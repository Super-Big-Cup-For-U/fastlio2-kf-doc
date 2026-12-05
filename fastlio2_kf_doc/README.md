# FAST-LIO2 中的卡尔曼滤波 · 推导笔记（中英双语）

> 从 IMU 连续运动学到点到面迭代更新，把 17 维误差状态、零偏传播、协方差预测和激光观测的每一步推导写清楚。
> **中文版：** [`index.html`](index.html) ｜ **English:** [`en/index.html`](en/index.html)

这是一个**完全离线**的单页网页文档：公式、字体和脚本全部本地化，双击 HTML 即可阅读，不需要联网，也不依赖任何 CDN。

---

## 内容

- **17 维流形状态**：位置、姿态（右扰动）、速度、陀螺零偏、加计零偏、重力方向（$S^2$ 两维）；固定 LiDAR–IMU 外参。
- **R 的旋转映射**：新增 §1.4，给出 Rodrigues 公式、对数映射、左右雅可比、矩阵指数导数引理与一阶 BCH 的完整证明。
- **误差方程**：名义/真实轨迹的精确差，$\delta\dot{\mathbf x}=F\delta\mathbf x+G\mathbf w$ 的逐项推导，$F,G$ 的雅可比来历。
- **离散化与协方差**：$\Phi=e^{F\Delta t}$、$\mathbf J_r$ 姿态块、$Q_d$ 的连续–离散换算、$P^-=\Phi P^+\Phi^\top+Q_d$。
- **LiDAR 观测**：点到面残差、$H_j$ 的完整链式求导、观测噪声、退化与可观性。
- **迭代更新**：MAP 目标、流形线性化、Woodbury、$e=Kr+(KH-I)\tilde d$、后验协方差与重置雅可比。
- **零偏修正**：分块 $K$、条件期望、边缘信息、数值例子与源码对照。

## 三个文档的关系

| 文件 | 角色 |
|---|---|
| [`index.html`](index.html) | **主文档**，完整推导与源码对照 |
| [`supplements/discretization_phi.html`](supplements/discretization_phi.html) | 补充：从 $F$ 到 $\Phi$ 再到 $P$ 的离散化与协方差传播 |
| [`supplements/white_noise_qd.html`](supplements/white_noise_qd.html) | 补充：Wiener 过程、白噪声的 $\delta$ 相关与 $Q_d$ |

主文档在 **§2.6、§2.9、§2.10、§4.2、§5.2** 等首次需要处给出补充文档索引；补充文档均为中文完整推导。

## 原始版本（存档）

根目录的 [`index_org.html`](index_org.html) 是**修订前的原始文档**：由最初的 `index_gpt.html` 直接重命名而来，内容未做任何改动，仅用于历史对照、审稿溯源与 diff。

- 它**不是**当前版本：没有 §1.4 的 Rodrigues/Exp 证明，没有折叠证明、去重与补充文档索引，也没有后续修正和英文版。
- 其中的补充文档链接仍使用旧的扁平路径 `discretization_phi.html#...`。为让这些旧链接与旧书签继续可用，根目录保留了两个**兼容重定向页**：
  - [`discretization_phi.html`](discretization_phi.html) → `supplements/discretization_phi.html`
  - [`white_noise_qd.html`](white_noise_qd.html) → `supplements/white_noise_qd.html`
- 阅读、引用与打印请使用当前主文档 [`index.html`](index.html)；`index_org.html` 仅作存档保留，不参与站内导航。

## 阅读方式

- **证明块默认折叠。** 带 `▸` 的证明 / 推导块点击展开；页首目录下方可“展开全部证明 / 收起全部证明”。
- **只保留首次完整证明。** 后文重复出现时，用一段回顾 + 锚点链接回到首次证明，避免同一推导写两遍。
- **深链自动展开。** 直接打开 `#pf-...` 形式的链接时，对应证明会自动展开。
- **打印自动展开。** 点击“打印 / 导出 PDF”时，所有折叠证明会临时展开，打印结束后恢复。

## 文件结构

```text
fastlio2-kf-doc/
├─ index.html                     # 中文主文档
├─ en/index.html                  # 英文主文档
├─ index_org.html                 # 修订前原始版本（仅重命名，未改动）
├─ discretization_phi.html        # 兼容旧链接：→ supplements/
├─ white_noise_qd.html            # 兼容旧链接：→ supplements/
├─ supplements/
│  ├─ discretization_phi.html     # 离散化补充
│  └─ white_noise_qd.html         # 白噪声补充
├─ assets/
│  ├─ main.css                    # 中英文共用样式
│  └─ main.js                     # 折叠、深链、打印、目录高亮
├─ katex/                         # 本地 KaTeX 0.16.x 与字体
├─ reviews/
│  ├─ derivation-audit.html       # 核查与修订报告
│  └─ archive/math-audit-2026-11.html  # 历史核查归档
├─ tools/
│  ├─ check_links.py               # 离线链接 / id / 折叠结构检查
│  └─ check_katex.js               # 用本地 KaTeX 逐条解析公式
├─ .nojekyll                      # GitHub Pages：跳过 Jekyll
├─ .gitattributes                 # 行尾与 index_org.html 原始字节保护
├─ .gitignore
└─ README.md
```

## 本地预览

直接双击 `index.html` 即可。若要让本地字体、`fetch` 和相对路径行为与线上完全一致，建议起一个静态服务器：

```bash
cd fastlio2-kf-doc
python -m http.server 8000
# 打开 http://localhost:8000/
```

## 校验

```bash
python tools/check_links.py

# 可选：用本地 KaTeX 逐条解析公式（需要 Node.js；不联网）
node tools/check_katex.js index.html
node tools/check_katex.js en/index.html
```

`check_links.py` 检查所有本地文件链接、页内锚点、重复 `id`，以及 `<details>/<summary>` 是否配对，不需要联网。`check_katex.js` 用仓库内的 KaTeX 对每条 `$...$` / `$$...$$` / `\(...\)` / `\[...\]` 做 `throwOnError` 解析。

本次修订另做了：

- 用本地 KaTeX 对全文公式逐条 `throwOnError` 解析：中文主文档 1906 条、两篇补充 583 + 277 条，**0 条语法错误**；
- 对 §3.4 数值例子用 numpy 独立复算，并对 $J_r$、$H_j$、$Q_d$、Woodbury、Joseph 形式、重置雅可比做有限差分 / 数值一致性检查；
- 逐项比对官方 `hku-mars/FAST_LIO` 的 `use-ikfom.hpp`、`esekfom.hpp`、`IMU_Processing.hpp`、`laserMapping.cpp`、`S2.hpp`；
- 英文版按片段校验 HTML 标签序列、数学符号与残留中文。

详见 [核查与修订报告](reviews/derivation-audit.html)。

## 发布到 GitHub Pages

1. 创建一个公开仓库，把本目录内容推送到 `main`。
2. 打开 **Settings → Pages**，Source 选择 **Deploy from a branch**，Branch 选 `main`，目录选 `/ (root)`。
3. 仓库根目录的 `.nojekyll` 会阻止 Jekyll 处理以 `_` 开头的文件；KaTeX 字体与 `assets/` 会按原路径提供。
4. 中文入口为 `https://<user>.github.io/<repo>/`，英文入口为 `https://<user>.github.io/<repo>/en/`。

## 约定

- 姿态采用**右扰动**：$R=\hat R\,\mathrm{Exp}(\delta\boldsymbol\theta)$，$\delta\boldsymbol\theta$ 在 IMU 体系表达。
- 有效误差状态为 **17 维**：位置 3、姿态 3、速度 3、陀螺零偏 3、加计零偏 3、重力切向 2。
- 源码 `state_ikfom` 仍保留 6 个外参常量，因此其流形自由度为 **23**；`get_f()` 返回 **24** 维（重力存 3 个数），`df_dx` 为 $24\times23$。本文固定外参后对应 **17 / 18**。
- 源码重力模长为 `9.809 m/s²`（`S2<double, 98090, 10000, 1>`）；文中用 $9.81$ 书写，差异只在逐位数值对照时需要考虑。
- 重力方向采用两个角坐标，$\mathbf B_x$ 为单位正交切基，$\mathbf B_g=-[\hat g_G]_\times\mathbf B_x$，$\mathbf B_g^\top\mathbf B_g=g_0^2I_2$，$\delta\gamma$ 单位为 rad。两篇补充文档与主文档使用同一约定。

## 勘误与贡献

欢迎通过 Issue 或 Pull Request 指出推导、符号、链接或英文表述问题。提交时请尽量附上：

- 所在章节与公式；
- 你的复算或反例；
- 建议的修正文本（LaTeX 或英文）。

## 第三方资源与许可

- 公式渲染使用 [KaTeX](https://katex.org/) 的本地资源（MIT License），字体来自 KaTeX 发行包。
- 文中引用的 FAST-LIO / FAST-LIO2 源码片段、文件名与接口名来自 [hku-mars/FAST_LIO](https://github.com/hku-mars/FAST_LIO)（GPL-2.0）及其论文；引用仅用于对照说明，版权归原作者。
- 本文的文字、图表与排版由作者整理；除引用代码外，转载与再使用请注明出处。

---

<details>
<summary><strong>English summary</strong></summary>

This repository contains a self-contained, offline bilingual derivation of the Kalman filter in FAST-LIO2. The Chinese edition is the primary text (`index.html`); the English edition is `en/index.html`. Both share `assets/main.css`, `assets/main.js`, and a local copy of KaTeX.

The notes cover the 17-dimensional error state (position, right-perturbation attitude, velocity, gyro/accelerometer biases, and a two-dimensional gravity direction on $S^2$), the continuous error dynamics and their discretization, the point-to-plane measurement Jacobian, the iterated MAP update, posterior covariance and reset Jacobian, and the bias-correction blocks. A new §1.4 derives the SO(3) exponential map (Rodrigues formula), the logarithmic map, the left/right Jacobians, the matrix-exponential derivative, and the first-order BCH formula.

Proofs are collapsible and are written in full only at their first occurrence; later uses link back to that anchor. The two Chinese supplements are indexed at their first point of use. Run `python tools/check_links.py` for an offline link/id check. See `reviews/derivation-audit.html` for the audit trail. The pre-revision Chinese original is preserved unchanged as `index_org.html` for provenance; use `index.html` for the current text.

</details>
