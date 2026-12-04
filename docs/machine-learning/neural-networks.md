---
pageClass: ml-notes
---

# 第四章 神经网络

## 第一节 神经网络基础 {#neural-network-basics}

### 1. 表征学习与归纳偏置 {#representation-nonlinearity-and-inductive-bias}

#### （1）从特征工程到表征学习

在传统机器学习中，我们经常先对原始输入做**特征工程**。例如，在邮件分类中，可以人为设计「链接数量」和「某个关键词出现的次数」作为特征。这些特征依赖设计者对问题的理解，构造复杂特征往往需要大量试验。

**表征**是原始数据的一种新的表示方式。把从原始输入 $x$ 到特征 $z$ 的过程写成特征映射，再把从特征到输出的过程写成预测函数。

$$
x \xrightarrow{\;\phi\;} z \xrightarrow{\;g_\omega\;} \hat y.
$$

在手工特征工程中，$\phi$ 通常由人预先确定，再利用得到的 $z$ 训练预测函数 $g_\omega$。**表征学习**给特征映射也引入可训练的参数 $\theta$。此时，模型可以写成

$$
z=\phi_\theta(x),\qquad \hat y=g_\omega\bigl(\phi_\theta(x)\bigr).
$$

$\theta$ 决定如何提取特征，$\omega$ 决定如何利用这些特征进行预测。在神经网络中，可以用前面的层学习表征，用最后一层或几层完成预测。训练时，两组参数由同一个预测损失联合优化。

$$
(\theta^*,\omega^*)=
\arg\min_{\theta,\omega}\frac{1}{N}\sum_{i=1}^{N}
L\!\left(y_i,g_\omega(\phi_\theta(x_i))\right).
$$

反向传播会把预测误差传回特征提取部分。这样，模型就可以根据当前任务调整中间表征，让后面的预测层更容易利用它。

#### （2）神经网络与传统机器学习的关系

以二分类逻辑回归为例。先计算线性评分 $s=w^\top x+b$，再用 Sigmoid 将评分转换为正类概率。

$$
p(y=1\mid x)=\sigma(s)=\frac{1}{1+e^{-s}}.
$$

一个使用 Sigmoid 激活、没有隐藏层的神经元，做的正是这两步。若都使用同一个二元交叉熵，并采用相同的正则化设置，两者的优化目标也等价。

$$
\mathcal L(w,b)=-\frac1N\sum_{i=1}^{N}
\bigl[y_i\log p_i+(1-y_i)\log(1-p_i)\bigr],
\qquad
p_i=\sigma(w^\top x_i+b).
$$

**神经网络一定比传统模型预测得更好吗？** 表达能力更强，意味着模型可以拟合更丰富的函数。预测效果还取决于数据量，以及模型的假设是否适合当前任务。

**归纳偏置**是模型在学习时对某类规律的偏好，由它的结构或学习方式带来。例如，逻辑回归假设正类概率的对数几率随输入特征线性变化。卷积网络利用局部连接和权重共享，让同一个局部模式可以在图像的不同位置被识别。当这种偏好与问题的结构匹配时，模型通常更容易从有限的数据中学到有效规律。这也解释了为什么会针对不同任务设计不同的神经网络架构。

### 2. 感知机 {#perceptron}

#### （1）基本结构

感知机是用于二分类的单个神经元。给定输入 $x=(x_1,\ldots,x_d)$，它先对各特征加权求和并加上偏置，再用阶跃函数输出类别。这里用 $+1$ 和 $-1$ 表示两类。

<figure class="neural-network-figure">
  <svg viewBox="0 0 560 325" role="img" aria-labelledby="perceptron-diagram-title perceptron-diagram-desc">
    <title id="perceptron-diagram-title">感知机结构</title>
    <desc id="perceptron-diagram-desc">各输入乘上对应权重，与偏置相加得到评分 s，评分经过阶跃函数得到预测类别。</desc>
    <defs>
      <marker id="perceptron-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="context-stroke" stroke-width="1.6"/>
      </marker>
    </defs>
    <g fill="none" stroke="var(--vp-c-text-3)" stroke-width="2" marker-end="url(#perceptron-arrow)">
      <path d="M 83 59 L 210 153"/>
      <path d="M 83 130 L 204 169"/>
      <path d="M 83 195 L 204 180"/>
      <path d="M 83 273 L 212 199"/>
    </g>
    <path d="M 245 87 V 134" fill="none" stroke="var(--vp-c-warning-1)" stroke-width="2" marker-end="url(#perceptron-arrow)"/>
    <g fill="none" stroke="var(--vp-c-text-1)" stroke-width="2" marker-end="url(#perceptron-arrow)">
      <path d="M 285 175 H 342"/>
      <path d="M 473 175 H 516"/>
    </g>
    <g fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-text-3)" stroke-width="1.7">
      <circle cx="54" cy="59" r="29"/>
      <circle cx="54" cy="130" r="29"/>
      <circle cx="54" cy="195" r="29"/>
      <circle cx="54" cy="273" r="29"/>
    </g>
    <circle cx="245" cy="58" r="29" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)" stroke-width="1.7"/>
    <circle cx="245" cy="175" r="40" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="1.7"/>
    <rect x="343" y="140" width="129" height="70" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)" stroke-width="1.7"/>
    <g fill="var(--vp-c-text-1)" text-anchor="middle" font-size="22">
      <text x="54" y="66">x₁</text>
      <text x="54" y="137">x₂</text>
      <text x="54" y="202">x₃</text>
      <text x="54" y="239">⋮</text>
      <text x="54" y="280">x<tspan baseline-shift="sub" font-size="14">d</tspan></text>
      <text x="142" y="91">w₁</text>
      <text x="142" y="141">w₂</text>
      <text x="142" y="183">w₃</text>
      <text x="142" y="223">w<tspan baseline-shift="sub" font-size="14">d</tspan></text>
      <text x="245" y="66">b</text>
      <text x="245" y="190" font-size="44">Σ</text>
      <text x="313" y="162">s</text>
      <text x="407.5" y="182">阶跃函数</text>
      <text x="537" y="183" font-size="25">ŷ</text>
    </g>
    <g text-anchor="middle" font-size="19">
      <text x="245" y="20" fill="var(--vp-c-warning-1)">偏置</text>
      <text x="245" y="243" fill="var(--vp-c-brand-1)">加权求和</text>
    </g>
  </svg>
  <figcaption>图 1　感知机的基本结构</figcaption>
</figure>

$$
s=w^\top x+b=\sum_{j=1}^{d}w_jx_j+b,\qquad
\hat y=\begin{cases}
+1,&s\ge 0,\\
-1,&s<0.
\end{cases}
$$

$w_j$ 是第 $j$ 个特征的权重，$b$ 是偏置，$s$ 是用于分类的评分。感知机直接用评分的符号选出类别。

#### （2）决策边界

当 $w\ne 0$ 时，决策边界是所有评分等于零的点组成的超平面。

$$
w^\top x+b=0.
$$

在二维平面上，它是一条直线。$w$ 垂直于这条直线，并指向评分增大的方向。固定 $w$ 时，改变 $b$ 会平移直线。例如，若 $w=(1,1)$、$b=-1$，直线就是 $x_1+x_2=1$。点 $(2,1)$ 的评分为 $2$，落在正侧。点 $(0,0)$ 的评分为 $-1$，落在负侧。

#### （3）损失函数

将真实标签 $y\in\{-1,+1\}$ 乘以评分，得到带符号的分类间隔 $m=y(w^\top x+b)$。当 $m>0$ 时，样本位于正确一侧。当 $m<0$ 时，样本位于错误一侧。$m=0$ 表示评分恰好为零。

感知机用下面的损失衡量样本的分类情况。

$$
\ell(w,b;x,y)=\max\bigl(0,-y(w^\top x+b)\bigr).
$$

样本分错时，损失是 $-m$，反映评分沿错误方向偏离了多少。间隔为正时损失为零。间隔恰好为零时损失也为零，但这个折点有多个合法的次梯度。下面的训练流程约定**间隔小于或等于零就更新**，因此即使初始参数全为零，训练也能开始。

#### （4）参数更新

若 $m\le 0$，感知机对当前样本使用次梯度 $(-yx,-y)$。设学习率为 $\eta>0$，更新为

$$
\boxed{
w\leftarrow w+\eta yx,\qquad b\leftarrow b+\eta y.
}
$$

若 $m>0$，跳过这个样本的更新。对同一个样本，把新参数代回计算间隔，可以看出这次更新的效果。

$$
m_{\text{新}}=m_{\text{旧}}+\eta(\lVert x\rVert^2+1).
$$

也就是说，每次更新都会提高当前样本的间隔。之后其他样本的更新还会改变分界线，因此需要反复检查训练样本。

#### （5）完整训练流程

**Step 1. 初始化参数。** 给定训练样本 $(x_i,y_i)$，令 $w=0$、$b=0$，设定学习率和最大训练轮数。遍历全部训练样本一次算一轮。

**Step 2. 计算当前样本的间隔。** 用当前参数计算评分 $s_i=w^\top x_i+b$，再计算 $m_i=y_i s_i$。

**Step 3. 判断并更新。** 如果 $m_i\le 0$，就更新 $w,b$。下一个样本立即使用更新后的参数。若 $m_i>0$，直接处理下一个样本。

**Step 4. 检查停止条件。** 若整轮没有一次更新，所有训练样本的间隔都为正，可以停止。标准感知机在线性可分的数据上会在有限次更新后停止。数据线性不可分时，更新可能持续，因此用最大轮数结束训练。

**Step 5. 对新样本预测。** 用训练得到的 $w,b$ 计算评分，再按评分的符号输出类别。

#### （6）感知机收敛定理

**如果有限的训练数据严格线性可分，标准感知机经过有限次参数更新后，一定能找到一个将所有训练样本严格分类的超平面。**

严格线性可分指存在一组参数 $(w,b)$，使每个训练样本都满足

$$
y_i(w^\top x_i+b)>0.
$$

继续沿用前面的更新约定，只要某个样本的间隔小于或等于零，就更新参数。反复遍历训练集，最终会有一整轮无需更新。此时，每个正样本的评分都大于零，每个负样本的评分都小于零。对线性不可分的数据，收敛定理的前提不成立，训练可能反复更新。

#### （7）感知机能表达哪些逻辑运算？

设 $x_1,x_2\in\{0,1\}$。为方便表示逻辑门，这里把负类输出记为 $0$，用 $H(s)$ 表示评分非负时输出 $1$、评分为负时输出 $0$ 的阶跃函数。

**AND 和 OR 都可以用一个感知机实现。** 两者都用 $x_1+x_2$ 作为加权和，区别在于阈值。AND 要求两个输入都是 $1$，OR 只要求至少一个输入是 $1$。

$$
\operatorname{AND}(x_1,x_2)=H(x_1+x_2-1.5),\qquad
\operatorname{OR}(x_1,x_2)=H(x_1+x_2-0.5).
$$

**XOR 无法用一个感知机实现。** 当两个输入不同时，XOR 输出 $1$。因此 $(1,0)$ 和 $(0,1)$ 是正类，$(0,0)$ 和 $(1,1)$ 是负类。两类各自连成的线段在 $(0.5,0.5)$ 相交，一条直线无法把两条线段严格分到两侧。

**将多个感知机分层组合，就能实现 XOR。** 第一层的两个神经元分别计算 OR 和 AND，得到 $h_{\mathrm{OR}}$ 和 $h_{\mathrm{AND}}$。输出层在「至少一个输入为 $1$，且两个输入没有同时为 $1$」时输出 $1$。

$$
\boxed{\operatorname{XOR}(x_1,x_2)=H(h_{\mathrm{OR}}-h_{\mathrm{AND}}-0.5).}
$$

这个网络用隐藏层先把输入转换成两个逻辑特征，再对这些特征做一次线性分类。

### 3. 多层感知机（MLP） {#mlp}

#### （1）基本网络架构

多层感知机（Multilayer Perceptron，MLP）是一种前馈神经网络。数据从输入层进入，依次经过隐藏层，最后由输出层给出预测。图中是一个有两个隐藏层的 MLP。

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 390" role="img" aria-labelledby="mlp-diagram-title mlp-diagram-desc">
    <title id="mlp-diagram-title">具有两个隐藏层的多层感知机</title>
    <desc id="mlp-diagram-desc">从左到右分别是三个输入特征、四个第一隐藏层神经元、三个第二隐藏层神经元和两个输出单元。相邻层之间全连接，信息从左向右流动。</desc>
    <rect x="194" y="52" width="100" height="277" rx="17" fill="var(--vp-c-brand-soft)" opacity=".5"/>
    <rect x="366" y="52" width="100" height="277" rx="17" fill="var(--vp-c-brand-soft)" opacity=".5"/>
    <path d="M94 119L222 84 M94 119L222 155 M94 119L222 226 M94 119L222 297 M94 191L222 84 M94 191L222 155 M94 191L222 226 M94 191L222 297 M94 263L222 84 M94 263L222 155 M94 263L222 226 M94 263L222 297 M266 84L394 119 M266 84L394 191 M266 84L394 263 M266 155L394 119 M266 155L394 191 M266 155L394 263 M266 226L394 119 M266 226L394 191 M266 226L394 263 M266 297L394 119 M266 297L394 191 M266 297L394 263 M438 119L566 155 M438 119L566 226 M438 191L566 155 M438 191L566 226 M438 263L566 155 M438 263L566 226" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3" opacity=".42"/>
    <g fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-text-3)" stroke-width="2">
      <circle cx="72" cy="119" r="22"/>
      <circle cx="72" cy="191" r="22"/>
      <circle cx="72" cy="263" r="22"/>
    </g>
    <g fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2">
      <circle cx="244" cy="84" r="22"/>
      <circle cx="244" cy="155" r="22"/>
      <circle cx="244" cy="226" r="22"/>
      <circle cx="244" cy="297" r="22"/>
    </g>
    <g fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2">
      <circle cx="416" cy="119" r="22"/>
      <circle cx="416" cy="191" r="22"/>
      <circle cx="416" cy="263" r="22"/>
    </g>
    <g fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)" stroke-width="2">
      <circle cx="588" cy="155" r="22"/>
      <circle cx="588" cy="226" r="22"/>
    </g>
    <g fill="var(--vp-c-text-1)" text-anchor="middle" font-size="20">
      <text x="72" y="32">输入层</text>
      <text x="244" y="32">隐藏层 1</text>
      <text x="416" y="32">隐藏层 2</text>
      <text x="588" y="32">输出层</text>
      <text x="72" y="125">x₁</text>
      <text x="72" y="197">x₂</text>
      <text x="72" y="269">x₃</text>
      <text x="244" y="90">h₁</text>
      <text x="244" y="161">h₂</text>
      <text x="244" y="232">h₃</text>
      <text x="244" y="303">h₄</text>
      <text x="416" y="125">h₁</text>
      <text x="416" y="197">h₂</text>
      <text x="416" y="269">h₃</text>
      <text x="588" y="161">ŷ₁</text>
      <text x="588" y="232">ŷ₂</text>
    </g>
    <g fill="var(--vp-c-text-2)" text-anchor="middle" font-size="18">
      <text x="72" y="354">3 个特征</text>
      <text x="244" y="354">4 个神经元</text>
      <text x="416" y="354">3 个神经元</text>
      <text x="588" y="354">2 个输出</text>
    </g>
    <path d="M 72 378 H 588 l -8 -5 M 588 378 l -8 5" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.5"/>
  </svg>
  <figcaption>图 2　MLP 的前向计算方向。每条连线表示一个可训练的权重，图中省略了偏置。</figcaption>
</figure>

| 层 | 作用 | 图中对应的计算 |
| --- | --- | --- |
| 输入层 | 接收并传递输入特征 | 将 3 个特征组成输入向量 $x$ |
| 隐藏层 | 组合上一层的信息，并通过非线性激活学习新的表征 | 先将 3 维输入变为 4 维表征，再变为 3 维表征 |
| 输出层 | 将最后一个隐藏层的表征转换为任务需要的输出 | 将 3 维表征映射为 2 个输出，例如两个类别的分数 |

#### （2）什么是全连接层？

在**全连接层**中，本层的每个神经元都会接收上一层的所有输出。以图中的第一个隐藏层为例，每个神经元都读取 $x_1,x_2,x_3$，但各自学习一组权重和一个偏置。

$$
z_j=w_{j1}x_1+w_{j2}x_2+w_{j3}x_3+b_j,\qquad
h_j=\sigma(z_j).
$$

其中，$z_j$ 是第 $j$ 个神经元的评分，$\sigma$ 是隐藏层使用的非线性激活函数，例如 ReLU。将 4 个神经元的计算合起来，就得到一次矩阵运算。

$$
z=Wx+b,\qquad h=\sigma(z),\qquad
W\in\mathbb R^{4\times 3},\quad b\in\mathbb R^4.
$$

#### （3）深度、宽度和 hidden size

- **深度（depth）**衡量网络有多少层。本节按带可训练权重的层来计数，输入层只传递数据，因此图中的网络有 **3 层**，其中 **2 层是隐藏层**。有些材料按隐藏层数量计数，比较时要先看计数口径。
- **宽度（width）**描述一层有多少个单元。图中两个隐藏层的宽度分别为 **4 和 3**。不同隐藏层可以有不同的宽度。
- **隐藏大小（hidden size）**是某个隐藏层输出的特征维度。在 MLP 中，它通常就等于该隐藏层的神经元数量。图中的两层可写成隐藏层大小 $\left[4,3\right]$。如果各隐藏层都用同一宽度，可以用一个 hidden size 来指定。

#### （4）多层神经网络的数学表达

沿用图中的 $3\to4\to3\to2$ 网络。上标 $(\ell)$ 表示第 $\ell$ 个计算层。每层先算激活前的值 $z^{(\ell)}$，再得到传给下一层的输出。

**第一隐藏层**把 3 维输入转换为 4 维表征。

$$
z^{(1)}=W^{(1)}x+b^{(1)},\qquad
h^{(1)}=\sigma_1(z^{(1)}).
$$

**第二隐藏层**接收第一隐藏层的输出，再将 4 维表征转换为 3 维表征。

$$
z^{(2)}=W^{(2)}h^{(1)}+b^{(2)},\qquad
h^{(2)}=\sigma_2(z^{(2)}).
$$

**输出层**根据最后一个隐藏层的表征生成两个输出。

$$
z^{(3)}=W^{(3)}h^{(2)}+b^{(3)},\qquad
\hat y=\sigma_3(z^{(3)}).
$$

若这两个输出表示类别概率，可以用 Softmax 将两个分数一起转换为概率。若任务直接使用回归值或分类分数，输出层可以用恒等映射，即 $\hat y=z^{(3)}$。

#### （5）一般化数学表达

设网络共有 $L$ 个计算层，把原始输入记作 $h^{(0)}=x$。对每一层 $\ell=1,\ldots,L$，重复以下两步。

$$
\boxed{z^{(\ell)}=W^{(\ell)}h^{(\ell-1)}+b^{(\ell)}}
$$

$$
\boxed{h^{(\ell)}=\sigma_\ell\!\left(z^{(\ell)}\right)}
$$

最终预测是 $\hat y=h^{(L)}$。若上一层有 $n_{\ell-1}$ 个单元，当前层有 $n_\ell$ 个单元，则

$$
W^{(\ell)}\in\mathbb R^{n_\ell\times n_{\ell-1}},\qquad
b^{(\ell)},\,z^{(\ell)},\,h^{(\ell)}\in\mathbb R^{n_\ell}.
$$

权重矩阵的行数对应当前层的单元数，列数对应上一层的输出维度。因此，图中三个权重矩阵的形状依次为 $4\times3$、$3\times4$ 和 $2\times3$。

#### （6）隐藏层的数学本质

在 MLP 中，一个隐藏层把上一层的特征变成新的表征。它先做**仿射变换**，学习如何组合特征并调整偏置，再做**非线性变换**，改变这些组合值在特征空间中的关系。

<figure class="lgbm-diagram" id="mlp-hidden-transformation" aria-label="隐藏层先对输入表征做仿射变换，再做非线性变换，输出新的特征表示">
  <div class="lgbm-flow"><strong>原始特征或上一层特征</strong> <i>h</i><sup>(ℓ−1)</sup></div>
  <div class="lgbm-flow" aria-hidden="true">↓</div>
  <div class="lgbm-flow"><span><strong>仿射变换</strong><br><i>z</i><sup>(ℓ)</sup> = <i>W</i><sup>(ℓ)</sup><i>h</i><sup>(ℓ−1)</sup> + <i>b</i><sup>(ℓ)</sup><br>特征组合、缩放、平移与维度变换</span></div>
  <div class="lgbm-flow" aria-hidden="true">↓</div>
  <div class="lgbm-flow"><span><strong>非线性变换</strong><br><i>h</i><sup>(ℓ)</sup> = σ<sub>ℓ</sub>(<i>z</i><sup>(ℓ)</sup>)<br>按激活函数改变各个特征值</span></div>
  <div class="lgbm-flow" aria-hidden="true">↓</div>
  <div class="lgbm-flow"><strong>新的特征表示</strong></div>
  <figcaption>图 3　从上一层特征到当前隐藏层的表征</figcaption>
</figure>

例如，$\operatorname{ReLU}(z)=\max(0,z)$ 会保留正值，把负值压到零。于是，同一个神经元可能对一部分输入有响应，对另一部分输入输出零。下一层就能把这些响应重新组合成更复杂的特征。

#### （7）为什么神经网络必须引入非线性

如果两层之间没有非线性激活，两层的计算可以直接合并。

$$
\begin{aligned}
h &= W_1x+b_1,\\
\hat y &= W_2h+b_2\\
       &= (W_2W_1)x+(W_2b_1+b_2).
\end{aligned}
$$

最后一行仍然是 $Wx+b$ 的形式。带偏置时，严格来说这是**仿射变换**。继续堆叠这类层，整个网络仍能合并成一个仿射层。即使只在最后加上 Sigmoid 做二分类，按 $0.5$ 划分类别时，决策边界仍然是线性的。

在隐藏层中引入非线性激活 $\sigma$，例如 ReLU，就可以让网络表示更复杂的函数。

$$
h=\sigma(W_1x+b_1),\qquad
\hat y=W_2h+b_2.
$$

**通用逼近定理**说明，使用合适的非线性激活函数时，即使只有一个隐藏层，只要隐藏神经元足够多且参数选得合适，就能在紧致区域（例如一个闭区间）上以任意精度逼近连续函数。

那么，为什么还需要深层网络？**能逼近一个函数**与**用多少神经元才能逼近它**是两个问题。若目标本身是多级运算的组合，例如 $f=f_3\circ f_2\circ f_1$，深层网络可以逐层表示这些中间结果。对于某些具有层次结构的函数，达到相同的逼近精度时，深层网络可能只需远少于浅层网络的神经元。

#### （8）MLP 的参数量计算 {#mlp-parameter-count}

**单层参数量**

上一层的宽度为 $n_{\mathrm{in}}$，当前全连接层的宽度为 $n_{\mathrm{out}}$。当前层的每个神经元都有 $n_{\mathrm{in}}$ 个输入权重和 1 个偏置，因此整层的参数量为

$$
\boxed{n_{\mathrm{in}}n_{\mathrm{out}}+n_{\mathrm{out}}
=(n_{\mathrm{in}}+1)n_{\mathrm{out}}}.
$$

**多层网络的总参数量**

设输入维度为 $n_0$，第 $\ell$ 个计算层的宽度为 $n_\ell$。如果每个计算层都是带偏置的全连接层，且激活函数没有可训练参数，就把各层的权重和偏置加起来。

$$
\boxed{N_{\mathrm{params}}=\sum_{\ell=1}^{L}(n_{\ell-1}+1)n_\ell}.
$$

**为什么相邻两层同时加宽，参数量会快速增长？**

全连接意味着相邻两层之间的**每一对单元都有一个权重**。如果输入和输出宽度同时扩大为原来的 $k$ 倍，连接权重会扩大为原来的 $k^2$ 倍，偏置则扩大为原来的 $k$ 倍。

$$
N_{\mathrm{layer}}(k)=k^2 n_{\mathrm{in}}n_{\mathrm{out}}+k n_{\mathrm{out}}.
$$

## 第二节 激活函数 {#activation-functions}

### 1. 激活函数在神经元中的位置

一个标准神经元先做仿射变换，再做激活函数变换。

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 230" role="img" aria-labelledby="activation-position-title">
    <title id="activation-position-title">输入沿权重连接汇总并加上偏置，得到激活前的值，经过激活函数后输出</title>
    <g fill="none" stroke="var(--vp-c-text-3)" stroke-width="2">
      <path d="M78 47L234 115 M78 115H234 M78 183L234 115 M272 43V77 l-6 -8 m6 8 l6 -8"/>
      <path d="M309 115H365 l-8 -6 m8 6 l-8 6 M499 115H553 l-8 -6 m8 6 l-8 6"/>
    </g>
    <g fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="2">
      <circle cx="53" cy="47" r="25"/><circle cx="53" cy="115" r="25"/><circle cx="53" cy="183" r="25"/><circle cx="272" cy="115" r="37"/>
    </g>
    <rect x="366" y="77" width="132" height="76" rx="12" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)" stroke-width="2"/>
    <path d="M389 132H420L471 94" fill="none" stroke="var(--vp-c-tip-1)" stroke-width="4"/>
    <circle cx="584" cy="115" r="30" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)" stroke-width="2"/>
    <g fill="var(--vp-c-text-1)" text-anchor="middle" font-size="20">
      <text x="53" y="54">x₁</text><text x="53" y="122">x₂</text><text x="53" y="190">x₃</text>
      <text x="133" y="63">w₁</text><text x="133" y="105">w₂</text><text x="133" y="175">w₃</text>
      <text x="272" y="31">偏置 b</text><text x="272" y="128" font-size="36">Σ</text>
      <text x="335" y="105">z</text><text x="584" y="122">h</text>
      <text x="272" y="184">仿射变换</text><text x="432" y="184">激活函数</text><text x="584" y="184">输出</text>
    </g>
  </svg>
  <figcaption>图 4　仿射变换先得到 z，激活函数再把 z 转换为输出 h。图中用 ReLU 的折线表示激活函数。</figcaption>
</figure>

**第一步是仿射变换。** 将输入的各个分量乘以对应权重，求和后加上偏置，得到激活前的值 $z$。

$$
z=w^\top x+b.
$$

**第二步是激活函数变换。** 把 $z$ 传给激活函数 $\sigma$，得到神经元的输出 $h$。

$$
h=\sigma(z).
$$

隐藏层的非线性激活让多层网络可以学习非线性表征。它还有一个直接影响训练的性质，即**激活函数在当前输入处的斜率决定了梯度通过该神经元时会被怎样缩放**。

### 2. 激活函数与梯度传播

#### （1）单个神经元中的梯度

设损失为 $\mathcal L$。已知后面传来的梯度 $\partial\mathcal L/\partial h$，用链式法则先得到激活前的梯度，再得到权重和偏置的梯度。

$$
\frac{\partial\mathcal L}{\partial z}
=\frac{\partial\mathcal L}{\partial h}\,\sigma'(z).
$$

$$
\nabla_w\mathcal L=\frac{\partial\mathcal L}{\partial z}\,x,\qquad
\frac{\partial\mathcal L}{\partial b}=\frac{\partial\mathcal L}{\partial z}.
$$

梯度取决于 $\sigma$ 在本次前向计算得到的 $z$ 处的斜率。若该处的斜率接近零，传给权重和偏置的梯度也会很小。

#### （2）多层网络中的梯度传播

考虑一个每层只有一个神经元的三层网络，令 $h^{(0)}=x$。每层执行以下计算。

$$
z^{(\ell)}=w_\ell h^{(\ell-1)}+b_\ell,\qquad
h^{(\ell)}=\sigma_\ell(z^{(\ell)}),\qquad \ell=1,2,3.
$$

相邻层输出之间的局部导数是 $w_\ell\sigma_\ell'(z^{(\ell)})$。计算第一层权重 $w_1$ 的梯度时，沿着输出回到第一层，最后用 $\partial z^{(1)}/\partial w_1=x$。

$$
\begin{aligned}
\frac{\partial\mathcal L}{\partial w_1}
={}&\frac{\partial\mathcal L}{\partial h^{(3)}}\,
       \sigma_3'(z^{(3)})w_3 \\
 &{}\cdot \sigma_2'(z^{(2)})w_2 \\
 &{}\cdot \sigma_1'(z^{(1)})x.
\end{aligned}
$$

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 185" role="img" aria-labelledby="activation-gradient-title">
    <title id="activation-gradient-title">前向计算从输入流向输出，反向传播每跨过一层就乘以该层的局部导数</title>
    <g fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)">
      <rect x="12" y="60" width="123" height="48" rx="9"/><rect x="175" y="60" width="123" height="48" rx="9"/>
      <rect x="338" y="60" width="123" height="48" rx="9"/><rect x="501" y="60" width="123" height="48" rx="9"/>
    </g>
    <g fill="none" stroke="var(--vp-c-brand-1)" stroke-width="2">
      <path d="M139 78h32 l-7 -5 m7 5 l-7 5 M302 78h32 l-7 -5 m7 5 l-7 5 M465 78h32 l-7 -5 m7 5 l-7 5"/>
    </g>
    <g fill="none" stroke="var(--vp-c-warning-1)" stroke-width="2">
      <path d="M171 93h-32 l7 -5 m-7 5 l7 5 M334 93h-32 l7 -5 m-7 5 l7 5 M497 93h-32 l7 -5 m-7 5 l7 5"/>
    </g>
    <g text-anchor="middle" font-size="20" fill="var(--vp-c-text-1)">
      <text x="318" y="36" fill="var(--vp-c-brand-1)">前向传播 →</text>
      <text x="73" y="91">输入</text><text x="236" y="91">隐藏层 1</text><text x="399" y="91">隐藏层 2</text><text x="562" y="91">输出层</text>
      <text x="155" y="137" fill="var(--vp-c-warning-1)">× w₁σ₁′</text>
      <text x="318" y="137" fill="var(--vp-c-warning-1)">× w₂σ₂′</text>
      <text x="481" y="137" fill="var(--vp-c-warning-1)">× w₃σ₃′</text>
      <text x="318" y="167" fill="var(--vp-c-warning-1)">← 反向传播</text>
    </g>
  </svg>
  <figcaption>图 5　反向计算相邻层输出之间的梯度时，每跨过一层就乘上该层的局部导数。</figcaption>
</figure>

为单独看激活函数的影响，暂把每层权重因子视为 $1$，并设每层激活导数均为 $0.25$。连乘因子随层数迅速变小。

$$
0.25^{10}\approx 9.54\times 10^{-7},\qquad
0.25^{20}\approx 9.09\times 10^{-13}.
$$

梯度到达浅层时可能已经很小，使这些层的参数更新缓慢。这是**梯度消失**的一种来源。实际网络每层有多个神经元，反向传播涉及局部雅可比矩阵的连乘，梯度大小由权重、激活导数和传播方向共同决定。

### 3. 基础激活函数 Step 与 Linear

#### 3.1 Step Function（阶跃函数）

早期感知机用阶跃函数把连续评分转换成离散的类别输出。这里沿用 $z$ 表示激活前的值，并约定 $z=0$ 时输出 $1$。

$$
f(z)=\begin{cases}
1,&z\ge 0,\\
0,&z<0.
\end{cases}
$$

$$
f'(z)=\begin{cases}
0,&z\ne 0,\\
\text{不存在},&z=0.
\end{cases}
$$

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 206" role="img" aria-labelledby="step-curve">
    <title id="step-curve">阶跃函数曲线。零点处上方是实心点，下方是空心点</title>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 33.3076923076923H620"/>
    </g>
    <path d="M60 148.6923076923077H620 M340 16V166" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60" y="191">-4</text>
      <text x="200" y="191">-2</text>
      <text x="340" y="191">0</text>
      <text x="480" y="191">2</text>
      <text x="620" y="191">4</text>
      <text x="642" y="191">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="153.6923076923077">0</text>
      <text x="49" y="38.3076923076923">1</text>
    </g>
    <g fill="none" stroke="var(--vp-c-brand-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M60 148.6923076923077H340 M340 33.3076923076923H620"/>
      <circle cx="340" cy="148.6923076923077" r="5" fill="var(--vp-c-bg)"/>
      <circle cx="340" cy="33.3076923076923" r="5" fill="var(--vp-c-brand-1)"/>
    </g>
  </svg>
  <figcaption>图 6　阶跃函数。空心点和实心点分别表示该端点不取、该端点取到。</figcaption>
</figure>

阶跃函数可以直接完成阈值分类。它在零点以外的导数为零，所以标准反向传播经过阶跃函数时，几乎处处得不到可用于更新前层的梯度。

#### 3.2 Linear Function（线性激活函数）

通常指恒等映射，输出等于输入。

$$
f(z)=z,\qquad \boxed{f'(z)=1}.
$$

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 206" role="img" aria-labelledby="identity-curve">
    <title id="identity-curve">恒等函数曲线。通过原点，斜率恒为1</title>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 166H620"/>
      <path d="M60 128.5H620"/>
      <path d="M60 53.5H620"/>
      <path d="M60 16H620"/>
    </g>
    <path d="M60 91H620 M340 16V166" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60" y="191">-4</text>
      <text x="200" y="191">-2</text>
      <text x="340" y="191">0</text>
      <text x="480" y="191">2</text>
      <text x="620" y="191">4</text>
      <text x="642" y="191">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="171">-4</text>
      <text x="49" y="133.5">-2</text>
      <text x="49" y="96">0</text>
      <text x="49" y="58.5">2</text>
      <text x="49" y="21">4</text>
    </g>
    <g fill="none" stroke="var(--vp-c-tip-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="60.0,166.00 67.0,164.13 74.0,162.25 81.0,160.38 88.0,158.50 95.0,156.63 102.0,154.75 109.0,152.88 116.0,151.00 123.0,149.13 130.0,147.25 137.0,145.38 144.0,143.50 151.0,141.63 158.0,139.75 165.0,137.88 172.0,136.00 179.0,134.13 186.0,132.25 193.0,130.38 200.0,128.50 207.0,126.63 214.0,124.75 221.0,122.88 228.0,121.00 235.0,119.13 242.0,117.25 249.0,115.38 256.0,113.50 263.0,111.63 270.0,109.75 277.0,107.88 284.0,106.00 291.0,104.13 298.0,102.25 305.0,100.38 312.0,98.50 319.0,96.63 326.0,94.75 333.0,92.88 340.0,91.00 347.0,89.13 354.0,87.25 361.0,85.38 368.0,83.50 375.0,81.63 382.0,79.75 389.0,77.88 396.0,76.00 403.0,74.13 410.0,72.25 417.0,70.38 424.0,68.50 431.0,66.63 438.0,64.75 445.0,62.88 452.0,61.00 459.0,59.13 466.0,57.25 473.0,55.37 480.0,53.50 487.0,51.63 494.0,49.75 501.0,47.88 508.0,46.00 515.0,44.13 522.0,42.25 529.0,40.38 536.0,38.50 543.0,36.62 550.0,34.75 557.0,32.88 564.0,31.00 571.0,29.13 578.0,27.25 585.0,25.38 592.0,23.50 599.0,21.62 606.0,19.75 613.0,17.87 620.0,16.00"/>
    </g>
  </svg>
  <figcaption>图 7　恒等映射的函数曲线是一条经过原点的直线。</figcaption>
</figure>

经过恒等映射时，梯度乘以 $1$。如果所有隐藏层都用恒等映射，多个仿射层仍可合并为一个仿射层。回归的输出层可以使用恒等映射，使预测值保留在整个实数范围内。

### 4. Sigmoid 激活函数 {#sigmoid-activation}

#### 4.1 数学表达

Sigmoid 将实数输入平滑地映射到 $(0,1)$。二分类模型可用它把输出分数转成正类概率。

$$
\boxed{\sigma(z)=\frac{1}{1+e^{-z}}},\qquad \sigma(z)\in(0,1).
$$

#### 4.2 导数推导

对 $(1+e^{-z})^{-1}$ 求导，再将分子 $e^{-z}$ 写成 $(1+e^{-z})-1$。

$$
\begin{aligned}
\sigma'(z)
&=\frac{e^{-z}}{(1+e^{-z})^2}\\
&=\frac{1}{1+e^{-z}}\left(1-\frac{1}{1+e^{-z}}\right).
\end{aligned}
$$

因此，只要知道前向传播得到的 $\sigma(z)$，就可以算出导数。

$$
\boxed{\sigma'(z)=\sigma(z)\bigl(1-\sigma(z)\bigr)}.
$$

#### 4.3 函数形态与导数形态

<figure class="neural-network-figure">
  <figcaption>Sigmoid 函数</figcaption>
  <svg viewBox="0 0 660 206" role="img" aria-labelledby="sigmoid-curve">
    <title id="sigmoid-curve">Sigmoid 函数曲线。经过零点处的0.5，两端接近0和1</title>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 94.44036697247707H620"/>
      <path d="M60 25.633027522935787H620"/>
    </g>
    <path d="M60 163.24770642201833H620 M340 16V166" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60" y="191">-8</text>
      <text x="200" y="191">-4</text>
      <text x="340" y="191">0</text>
      <text x="480" y="191">4</text>
      <text x="620" y="191">8</text>
      <text x="642" y="191">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="168.24770642201833">0</text>
      <text x="49" y="99.44036697247707">0.5</text>
      <text x="49" y="30.633027522935787">1</text>
    </g>
    <g fill="none" stroke="var(--vp-c-brand-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="60.0,163.20 67.0,163.19 74.0,163.18 81.0,163.16 88.0,163.15 95.0,163.12 102.0,163.09 109.0,163.06 116.0,163.02 123.0,162.97 130.0,162.91 137.0,162.83 144.0,162.74 151.0,162.63 158.0,162.49 165.0,162.33 172.0,162.12 179.0,161.88 186.0,161.58 193.0,161.21 200.0,160.77 207.0,160.24 214.0,159.59 221.0,158.80 228.0,157.86 235.0,156.72 242.0,155.36 249.0,153.73 256.0,151.80 263.0,149.52 270.0,146.84 277.0,143.73 284.0,140.13 291.0,136.03 298.0,131.39 305.0,126.24 312.0,120.58 319.0,114.48 326.0,108.02 333.0,101.30 340.0,94.44 347.0,87.58 354.0,80.86 361.0,74.40 368.0,68.30 375.0,62.64 382.0,57.49 389.0,52.86 396.0,48.75 403.0,45.15 410.0,42.04 417.0,39.36 424.0,37.08 431.0,35.15 438.0,33.52 445.0,32.16 452.0,31.02 459.0,30.08 466.0,29.29 473.0,28.64 480.0,28.11 487.0,27.67 494.0,27.30 501.0,27.00 508.0,26.76 515.0,26.55 522.0,26.39 529.0,26.25 536.0,26.14 543.0,26.05 550.0,25.97 557.0,25.91 564.0,25.86 571.0,25.82 578.0,25.79 585.0,25.76 592.0,25.74 599.0,25.72 606.0,25.70 613.0,25.69 620.0,25.68"/>
      <circle cx="340" cy="94.44036697247707" r="4" fill="var(--vp-c-bg)"/>
    </g>
  </svg>
  <figcaption>Sigmoid 导数</figcaption>
  <svg viewBox="0 0 660 206" role="img" aria-labelledby="sigmoid-derivative-curve">
    <title id="sigmoid-derivative-curve">Sigmoid 导数曲线。在零点达到峰值0.25</title>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 96.17241379310344H620"/>
      <path d="M60 31.517241379310356H620"/>
    </g>
    <path d="M60 160.82758620689657H620 M340 16V166" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60" y="191">-8</text>
      <text x="200" y="191">-4</text>
      <text x="340" y="191">0</text>
      <text x="480" y="191">4</text>
      <text x="620" y="191">8</text>
      <text x="642" y="191">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="165.82758620689657">0</text>
      <text x="49" y="101.17241379310344">0.125</text>
      <text x="49" y="36.517241379310356">0.25</text>
    </g>
    <g fill="none" stroke="var(--vp-c-warning-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="60.0,160.65 67.0,160.62 74.0,160.57 81.0,160.51 88.0,160.44 95.0,160.36 102.0,160.25 109.0,160.13 116.0,159.97 123.0,159.78 130.0,159.55 137.0,159.27 144.0,158.93 151.0,158.51 158.0,158.01 165.0,157.39 172.0,156.64 179.0,155.73 186.0,154.63 193.0,153.30 200.0,151.69 207.0,149.76 214.0,147.44 221.0,144.66 228.0,141.36 235.0,137.46 242.0,132.88 249.0,127.54 256.0,121.39 263.0,114.38 270.0,106.52 277.0,97.86 284.0,88.54 291.0,78.75 298.0,68.81 305.0,59.13 312.0,50.18 319.0,42.49 326.0,36.55 333.0,32.80 340.0,31.52 347.0,32.80 354.0,36.55 361.0,42.49 368.0,50.18 375.0,59.13 382.0,68.81 389.0,78.75 396.0,88.54 403.0,97.86 410.0,106.52 417.0,114.38 424.0,121.39 431.0,127.54 438.0,132.88 445.0,137.46 452.0,141.36 459.0,144.66 466.0,147.44 473.0,149.76 480.0,151.69 487.0,153.30 494.0,154.63 501.0,155.73 508.0,156.64 515.0,157.39 522.0,158.01 529.0,158.51 536.0,158.93 543.0,159.27 550.0,159.55 557.0,159.78 564.0,159.97 571.0,160.13 578.0,160.25 585.0,160.36 592.0,160.44 599.0,160.51 606.0,160.57 613.0,160.62 620.0,160.65"/>
      <circle cx="340" cy="31.517241379310356" r="4" fill="var(--vp-c-bg)"/>
    </g>
  </svg>
  <figcaption>图 8　上图标出函数值 0.5，下图标出导数峰值 0.25。两幅图使用相同的横轴范围。</figcaption>
</figure>

#### 4.4 导数的最大值

令 $p=\sigma(z)$，导数可写成 $p(1-p)=\tfrac14-(p-\tfrac12)^2$。因此

$$
\boxed{0<\sigma'(z)\le\frac14}.
$$

当且仅当 $p=0.5$（即 $z=0$）时，导数达到最大值 $0.25$。

#### 4.5 饱和问题

| 输入 $z$ | Sigmoid 输出 | 导数 |
| ---: | ---: | ---: |
| -10 | 0.000045 | 0.000045 |
| -5 | 0.006693 | 0.006648 |
| -2 | 0.119203 | 0.104994 |
| 0 | 0.500000 | 0.250000 |
| 2 | 0.880797 | 0.104994 |
| 5 | 0.993307 | 0.006648 |
| 10 | 0.999955 | 0.000045 |

当 $|z|$ 较大时，输出分别趋近于 $0$ 或 $1$，曲线变平，导数接近零，这称为**饱和**。反向梯度乘上这个很小的导数后会显著减小。在深层网络中，多个饱和单元的导数连乘会进一步削弱传到浅层的梯度。

#### 4.6 非零中心化

Sigmoid 的输出 $h_i$ 始终为正。若下一层的一个神经元接收这些输出，令 $\delta$ 表示损失对它的激活前值 $z$ 的梯度，则

$$
z=\sum_i w_i h_i+b,\qquad
\delta=\frac{\partial\mathcal L}{\partial z},\qquad
\frac{\partial\mathcal L}{\partial w_i}=\delta h_i.
$$

对**单个样本、同一个神经元**，由于所有 $h_i>0$，各输入权重的梯度都与 $\delta$ 同号。用该样本做普通梯度下降时，这些权重会一起增大或一起减小。若需要让部分权重增加、部分权重减少，单样本的更新可能需要多走几步。批量聚合、归一化和优化器都会影响实际的更新路径。

### 5. Tanh 激活函数 {#tanh-activation}

Tanh（/ˈtæntʃ/）是 Hyperbolic Tangent 的缩写，中文叫**双曲正切函数**。它和 Sigmoid 一样具有平滑的 S 形曲线。

#### 5.1 数学表达

$$
\boxed{\tanh(z)=\frac{e^z-e^{-z}}{e^z+e^{-z}}},\qquad
\tanh(z)\in(-1,1).
$$

$\tanh(0)=0$，且 $\tanh(-z)=-\tanh(z)$，所以曲线关于原点对称。输入趋向负无穷或正无穷时，输出分别趋近于 $-1$ 或 $1$。

#### 5.2 Tanh 与 Sigmoid 的关系

将 Sigmoid 的输入换成 $2z$，再把输出乘以 $2$ 并减去 $1$。

$$
2\sigma(2z)-1
=\frac{2}{1+e^{-2z}}-1
=\frac{1-e^{-2z}}{1+e^{-2z}}
=\frac{e^z-e^{-z}}{e^z+e^{-z}}.
$$

$$
\boxed{\tanh(z)=2\sigma(2z)-1}.
$$

从图形上看，$\sigma(2z)$ 把 Sigmoid 的曲线在水平方向压缩为原来的一半。再把输出放大两倍并向下平移 $1$，值域就从 $(0,1)$ 变为 $(-1,1)$。

#### 5.3 导数

用上一节的 Sigmoid 导数和链式法则，可以直接求出 Tanh 的导数。

$$
\begin{aligned}
\tanh'(z)
&=4\sigma(2z)\bigl(1-\sigma(2z)\bigr)\\
&=1-\bigl(2\sigma(2z)-1\bigr)^2.
\end{aligned}
$$

$$
\boxed{\tanh'(z)=1-\tanh^2(z)},\qquad
0<\tanh'(z)\le 1.
$$

当且仅当 $z=0$ 时，导数等于 $1$。当 $|z|$ 增大时，$\tanh^2(z)$ 接近 $1$，导数也就接近零。

#### 5.4 Sigmoid 与 Tanh 的直观对比

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 36" aria-hidden="true">
    <path d="M205 18H238" stroke="var(--vp-c-brand-1)" stroke-width="3" stroke-dasharray="6 4"/>
    <path d="M366 18H399" stroke="var(--vp-c-tip-1)" stroke-width="3"/>
    <g fill="var(--vp-c-text-1)" font-size="18">
      <text x="250" y="24">Sigmoid</text>
      <text x="411" y="24">Tanh</text>
    </g>
  </svg>
  <svg viewBox="0 0 660 211" role="img" aria-labelledby="tanh-function-comparison">
    <title id="tanh-function-comparison">Sigmoid 在零点输出 0.5，Tanh 在零点输出 0</title>
    <text x="60" y="15" fill="var(--vp-c-text-1)" font-size="16">函数值对比</text>
    <g fill="none" stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 166.30H620"/>
      <path d="M60 130.65H620"/>
      <path d="M60 59.35H620"/>
      <path d="M60 23.70H620"/>
    </g>
    <path d="M60 95.00H620 M340 18V172" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60.00" y="195">-6</text>
      <text x="200.00" y="195">-3</text>
      <text x="340.00" y="195">0</text>
      <text x="480.00" y="195">3</text>
      <text x="620.00" y="195">6</text>
      <text x="642" y="195">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="171.30">-1</text>
      <text x="49" y="135.65">-0.5</text>
      <text x="49" y="100.00">0</text>
      <text x="49" y="64.35">0.5</text>
      <text x="49" y="28.70">1</text>
    </g>
    <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <polyline stroke="var(--vp-c-brand-1)" stroke-dasharray="6 4" points="60.0,94.82 67.0,94.80 74.0,94.76 81.0,94.72 88.0,94.68 95.0,94.63 102.0,94.57 109.0,94.50 116.0,94.42 123.0,94.32 130.0,94.22 137.0,94.09 144.0,93.95 151.0,93.78 158.0,93.59 165.0,93.36 172.0,93.10 179.0,92.81 186.0,92.46 193.0,92.07 200.0,91.62 207.0,91.10 214.0,90.51 221.0,89.84 228.0,89.07 235.0,88.20 242.0,87.22 249.0,86.12 256.0,84.89 263.0,83.51 270.0,81.99 277.0,80.32 284.0,78.50 291.0,76.52 298.0,74.39 305.0,72.13 312.0,69.74 319.0,67.24 326.0,64.66 333.0,62.02 340.0,59.35 347.0,56.68 354.0,54.04 361.0,51.46 368.0,48.97 375.0,46.58 382.0,44.31 389.0,42.19 396.0,40.21 403.0,38.38 410.0,36.71 417.0,35.19 424.0,33.82 431.0,32.58 438.0,31.48 445.0,30.50 452.0,29.63 459.0,28.87 466.0,28.19 473.0,27.60 480.0,27.08 487.0,26.63 494.0,26.24 501.0,25.90 508.0,25.60 515.0,25.34 522.0,25.12 529.0,24.92 536.0,24.76 543.0,24.61 550.0,24.49 557.0,24.38 564.0,24.29 571.0,24.21 578.0,24.14 585.0,24.08 592.0,24.02 599.0,23.98 606.0,23.94 613.0,23.91 620.0,23.88"/>
      <polyline stroke="var(--vp-c-tip-1)" points="60.0,166.30 67.0,166.30 74.0,166.29 81.0,166.29 88.0,166.29 95.0,166.29 102.0,166.29 109.0,166.29 116.0,166.29 123.0,166.28 130.0,166.28 137.0,166.27 144.0,166.26 151.0,166.25 158.0,166.24 165.0,166.22 172.0,166.19 179.0,166.15 186.0,166.10 193.0,166.03 200.0,165.94 207.0,165.82 214.0,165.66 221.0,165.43 228.0,165.13 235.0,164.73 242.0,164.19 249.0,163.47 256.0,162.50 263.0,161.22 270.0,159.53 277.0,157.32 284.0,154.44 291.0,150.74 298.0,146.07 305.0,140.28 312.0,133.29 319.0,125.08 326.0,115.77 333.0,105.61 340.0,95.00 347.0,84.39 354.0,74.23 361.0,64.92 368.0,56.71 375.0,49.72 382.0,43.93 389.0,39.26 396.0,35.56 403.0,32.68 410.0,30.47 417.0,28.78 424.0,27.50 431.0,26.53 438.0,25.81 445.0,25.27 452.0,24.87 459.0,24.57 466.0,24.34 473.0,24.18 480.0,24.06 487.0,23.97 494.0,23.90 501.0,23.85 508.0,23.81 515.0,23.78 522.0,23.76 529.0,23.75 536.0,23.74 543.0,23.73 550.0,23.72 557.0,23.72 564.0,23.71 571.0,23.71 578.0,23.71 585.0,23.71 592.0,23.71 599.0,23.71 606.0,23.71 613.0,23.70 620.0,23.70"/>
    </g>
  </svg>
  <svg viewBox="0 0 660 211" role="img" aria-labelledby="tanh-derivative-comparison">
    <title id="tanh-derivative-comparison">两条导数曲线均在零点达到峰值，Sigmoid 为 0.25，Tanh 为 1</title>
    <text x="60" y="15" fill="var(--vp-c-text-1)" font-size="16">导数对比</text>
    <g fill="none" stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 132.99H620"/>
      <path d="M60 98.76H620"/>
      <path d="M60 64.54H620"/>
      <path d="M60 30.32H620"/>
    </g>
    <path d="M60 167.21H620 M340 18V172" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60.00" y="195">-6</text>
      <text x="200.00" y="195">-3</text>
      <text x="340.00" y="195">0</text>
      <text x="480.00" y="195">3</text>
      <text x="620.00" y="195">6</text>
      <text x="642" y="195">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="172.21">0</text>
      <text x="49" y="137.99">0.25</text>
      <text x="49" y="103.76">0.5</text>
      <text x="49" y="69.54">0.75</text>
      <text x="49" y="35.32">1</text>
    </g>
    <g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <polyline stroke="var(--vp-c-brand-1)" stroke-dasharray="6 4" points="60.0,166.87 67.0,166.82 74.0,166.75 81.0,166.68 88.0,166.60 95.0,166.50 102.0,166.38 109.0,166.25 116.0,166.10 123.0,165.92 130.0,165.72 137.0,165.49 144.0,165.22 151.0,164.90 158.0,164.55 165.0,164.14 172.0,163.66 179.0,163.13 186.0,162.51 193.0,161.82 200.0,161.02 207.0,160.13 214.0,159.13 221.0,158.01 228.0,156.77 235.0,155.40 242.0,153.90 249.0,152.28 256.0,150.55 263.0,148.71 270.0,146.79 277.0,144.83 284.0,142.86 291.0,140.92 298.0,139.08 305.0,137.38 312.0,135.89 319.0,134.66 326.0,133.75 333.0,133.18 340.0,132.99 347.0,133.18 354.0,133.75 361.0,134.66 368.0,135.89 375.0,137.38 382.0,139.08 389.0,140.92 396.0,142.86 403.0,144.83 410.0,146.79 417.0,148.71 424.0,150.55 431.0,152.28 438.0,153.90 445.0,155.40 452.0,156.77 459.0,158.01 466.0,159.13 473.0,160.13 480.0,161.02 487.0,161.82 494.0,162.51 501.0,163.13 508.0,163.66 515.0,164.14 522.0,164.55 529.0,164.90 536.0,165.22 543.0,165.49 550.0,165.72 557.0,165.92 564.0,166.10 571.0,166.25 578.0,166.38 585.0,166.50 592.0,166.60 599.0,166.68 606.0,166.75 613.0,166.82 620.0,166.87"/>
      <polyline stroke="var(--vp-c-tip-1)" points="60.0,167.21 67.0,167.20 74.0,167.20 81.0,167.20 88.0,167.20 95.0,167.19 102.0,167.19 109.0,167.18 116.0,167.17 123.0,167.16 130.0,167.14 137.0,167.12 144.0,167.09 151.0,167.04 158.0,166.98 165.0,166.91 172.0,166.80 179.0,166.66 186.0,166.47 193.0,166.21 200.0,165.86 207.0,165.39 214.0,164.76 221.0,163.91 228.0,162.78 235.0,161.26 242.0,159.24 249.0,156.56 256.0,153.03 263.0,148.42 270.0,142.47 277.0,134.90 284.0,125.46 291.0,113.99 298.0,100.56 305.0,85.54 312.0,69.80 319.0,54.69 326.0,41.94 333.0,33.35 340.0,30.32 347.0,33.35 354.0,41.94 361.0,54.69 368.0,69.80 375.0,85.54 382.0,100.56 389.0,113.99 396.0,125.46 403.0,134.90 410.0,142.47 417.0,148.42 424.0,153.03 431.0,156.56 438.0,159.24 445.0,161.26 452.0,162.78 459.0,163.91 466.0,164.76 473.0,165.39 480.0,165.86 487.0,166.21 494.0,166.47 501.0,166.66 508.0,166.80 515.0,166.91 522.0,166.98 529.0,167.04 536.0,167.09 543.0,167.12 550.0,167.14 557.0,167.16 564.0,167.17 571.0,167.18 578.0,167.19 585.0,167.19 592.0,167.20 599.0,167.20 606.0,167.20 613.0,167.20 620.0,167.21"/>
    </g>
  </svg>
  <figcaption>图 9　Sigmoid 和 Tanh 的函数值及导数。两图使用相同的横轴范围。</figcaption>
</figure>

#### 5.5 Tanh 相比 Sigmoid 改善了什么？

| 对比维度 | Sigmoid | Tanh |
| --- | --- | --- |
| 值域 | $(0,1)$ | $(-1,1)$ |
| 零点输出 | $0.5$ | $0$ |
| 关于原点对称 | 否 | 是 |
| 最大导数 | $0.25$ | $1$ |
| 饱和问题 | 存在 | 存在 |
| 梯度消失 | 可能发生 | 仍可能发生 |

Tanh 的输出可以有正有负。对下一层的同一个神经元，$\partial\mathcal L/\partial w_i=\delta h_i$，各权重的梯度符号可以随 $h_i$ 的符号不同而变化。Tanh 在原点附近的导数也更大，梯度经过这段曲线时衰减较少。进入两端的饱和区域后，Tanh 的导数同样会迅速趋近于零。

### 6. ReLU 激活函数 {#relu-activation}

ReLU（Rectified Linear Unit，修正线性单元）是常用的隐藏层激活函数。它保留正输入，把非正输入变为零。

#### 6.1 数学表达

$$
\boxed{\operatorname{ReLU}(z)=\max(0,z)}
$$

$$
\operatorname{ReLU}(z)=
\begin{cases}
z,&z>0,\\
0,&z\le 0,
\end{cases}
\qquad
\operatorname{ReLU}(z)\in[0,+\infty).
$$

#### 6.2 导数

ReLU 是分段线性的。正半轴是斜率为 $1$ 的直线，负半轴是斜率为 $0$ 的水平线。

$$
\boxed{\operatorname{ReLU}'(z)=
\begin{cases}
1,&z>0,\\
0,&z<0.
\end{cases}}
$$

在 $z=0$ 处，左右导数分别为 $0$ 和 $1$，所以数学导数不存在。反向传播实现可以在这里选取一个次梯度，常见的约定是取 $0$。

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 220" role="img" aria-labelledby="relu-curves-title">
    <title id="relu-curves-title">ReLU 函数与导数。函数在负半轴为零，正半轴斜率为一。导数在原点两侧分别为零和一，原点用空心点表示。</title>
    <g text-anchor="middle" fill="var(--vp-c-text-1)" font-size="20">
      <text x="163" y="27">ReLU 函数</text>
      <text x="495" y="27">ReLU 导数</text>
    </g>
    <g fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.5">
      <path d="M30 163H306 M163 47V186 M362 163H638 M495 47V186"/>
    </g>
    <path d="M30 163H163L294 52" fill="none" stroke="var(--vp-c-brand-1)" stroke-width="4"/>
    <g fill="none" stroke="var(--vp-c-warning-1)" stroke-width="4">
      <path d="M362 163H495 M495 70H638"/>
      <circle cx="495" cy="163" r="5" fill="var(--vp-c-bg)"/>
      <circle cx="495" cy="70" r="5" fill="var(--vp-c-bg)"/>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16">
      <text x="150" y="204">0</text><text x="305" y="185">z</text>
      <text x="480" y="204">0</text><text x="638" y="185">z</text><text x="470" y="75">1</text>
    </g>
  </svg>
  <figcaption>图 10　右图的两个空心点表示数学导数在零点未定义。</figcaption>
</figure>

#### 6.3 为什么 ReLU 可以缓解梯度消失？

沿用前面的标量传播分析，暂把一条路径上的权重都设为 $1$。经过 $L$ 层时，Sigmoid 每层的导数最多是 $1/4$，因此激活导数的乘积最多为 $(1/4)^L$。如果 ReLU 路径上的每个神经元都处于正半轴，激活导数的乘积为 $1^L=1$。

$$
\text{Sigmoid 的最大倍率}=\left(\frac14\right)^L,\qquad
\text{ReLU 全部正激活时的倍率}=1.
$$

在这条正激活路径上，ReLU 的导数本身不会缩小梯度。实际网络中，权重矩阵的连乘仍然可能使梯度衰减或放大，处于负半轴的 ReLU 也会把对应的梯度置零。

#### 6.4 稀疏激活

ReLU 按元素作用于一层的激活前向量 $z$。负值变为精确的零，正值保留，因此同一层可以对不同输入激活不同的神经元。

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 163" role="img" aria-labelledby="relu-sparsity-title">
    <title id="relu-sparsity-title">六个输入中三个为负值，经过 ReLU 后有三个输出为零</title>
    <g text-anchor="middle" font-size="23">
    <text x="40" y="40" fill="var(--vp-c-text-1)">z</text>
    <text x="40" y="135" fill="var(--vp-c-text-1)">h</text>
    <rect x="78" y="12" width="80" height="42" rx="8" fill="var(--vp-c-danger-soft)"/>
    <rect x="78" y="107" width="80" height="42" rx="8" fill="var(--vp-c-bg-soft)"/>
    <path d="M118 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="118" y="40" fill="var(--vp-c-danger-1)">−2</text>
    <text x="118" y="135" fill="var(--vp-c-text-2)">0</text>
    <rect x="170" y="12" width="80" height="42" rx="8" fill="var(--vp-c-brand-soft)"/>
    <rect x="170" y="107" width="80" height="42" rx="8" fill="var(--vp-c-tip-soft)"/>
    <path d="M210 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="210" y="40" fill="var(--vp-c-brand-1)">1.5</text>
    <text x="210" y="135" fill="var(--vp-c-tip-1)">1.5</text>
    <rect x="262" y="12" width="80" height="42" rx="8" fill="var(--vp-c-danger-soft)"/>
    <rect x="262" y="107" width="80" height="42" rx="8" fill="var(--vp-c-bg-soft)"/>
    <path d="M302 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="302" y="40" fill="var(--vp-c-danger-1)">−0.8</text>
    <text x="302" y="135" fill="var(--vp-c-text-2)">0</text>
    <rect x="354" y="12" width="80" height="42" rx="8" fill="var(--vp-c-brand-soft)"/>
    <rect x="354" y="107" width="80" height="42" rx="8" fill="var(--vp-c-tip-soft)"/>
    <path d="M394 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="394" y="40" fill="var(--vp-c-brand-1)">3</text>
    <text x="394" y="135" fill="var(--vp-c-tip-1)">3</text>
    <rect x="446" y="12" width="80" height="42" rx="8" fill="var(--vp-c-danger-soft)"/>
    <rect x="446" y="107" width="80" height="42" rx="8" fill="var(--vp-c-bg-soft)"/>
    <path d="M486 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="486" y="40" fill="var(--vp-c-danger-1)">−1</text>
    <text x="486" y="135" fill="var(--vp-c-text-2)">0</text>
    <rect x="538" y="12" width="80" height="42" rx="8" fill="var(--vp-c-brand-soft)"/>
    <rect x="538" y="107" width="80" height="42" rx="8" fill="var(--vp-c-tip-soft)"/>
    <path d="M578 63v33 l-5 -7 m5 7 l5 -7" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7"/>
    <text x="578" y="40" fill="var(--vp-c-brand-1)">0.5</text>
    <text x="578" y="135" fill="var(--vp-c-tip-1)">0.5</text>
    </g>
  </svg>
  <figcaption>图 11　6 个输出中有 3 个为零，这次前向计算的激活稀疏率为 50%。</figcaption>
</figure>

#### 6.5 Dying ReLU（神经元死亡）

对一个样本，若该神经元的 $z<0$，便有 $\operatorname{ReLU}'(z)=0$。反向传播的梯度乘上这个零，该样本就无法通过这条路径给该神经元的输入权重和偏置提供任务梯度。

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 170" role="img" aria-labelledby="relu-dying-title">
    <title id="relu-dying-title">正输入的局部梯度乘以一，负输入的局部梯度乘以零</title>
    <rect x="20" y="12" width="286" height="143" rx="12" fill="var(--vp-c-tip-soft)"/>
    <rect x="334" y="12" width="286" height="143" rx="12" fill="var(--vp-c-danger-soft)"/>
    <g text-anchor="middle" font-size="20">
      <text x="163" y="45" fill="var(--vp-c-tip-1)">正半轴激活</text>
      <text x="477" y="45" fill="var(--vp-c-danger-1)">负半轴失活</text>
      <text x="163" y="82" fill="var(--vp-c-text-1)">z = 2，输出 = 2</text>
      <text x="477" y="82" fill="var(--vp-c-text-1)">z = −3，输出 = 0</text>
      <text x="163" y="123" fill="var(--vp-c-tip-1)">局部导数为 1，梯度通过</text>
      <text x="477" y="123" fill="var(--vp-c-danger-1)">局部导数为 0，梯度截断</text>
    </g>
  </svg>
  <figcaption>图 12　同一个 ReLU 神经元在不同输入下的梯度传播。</figcaption>
</figure>

对单个样本输出零是正常的稀疏激活。**当一个神经元长期对几乎所有训练样本都处于负半轴时，才会出现 Dying ReLU。** 如果上游特征或参数也没有变化把它推回正半轴，它就可能一直收不到有效的任务梯度。

### 7. Leaky ReLU 与 PReLU {#leaky-relu-and-prelu}

ReLU 在负半轴的导数为零，反向梯度在这里会被截断。Leaky ReLU 和 PReLU 都给负半轴保留一段有斜率的直线。前者固定斜率，后者通过训练学习斜率。

#### 7.1 Leaky ReLU 的数学表达

设 $\alpha$ 为预先设定的负半轴斜率，通常取 $0<\alpha<1$。

$$
\boxed{f(z)=
\begin{cases}
z,&z\ge 0,\\
\alpha z,&z<0.
\end{cases}}
$$

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 236" role="img" aria-labelledby="leaky-relu-curve-title">
    <title id="leaky-relu-curve-title">ReLU 与 Leaky ReLU 在正半轴重合，负半轴上 ReLU 水平，Leaky ReLU 保留斜率</title>
    <path d="M45 147H605 M320 24V211" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.4"/>
    <path d="M55 147H320" fill="none" stroke="var(--vp-c-brand-1)" stroke-width="3" stroke-dasharray="6 4"/>
    <path d="M55 181L320 147" fill="none" stroke="var(--vp-c-tip-1)" stroke-width="3"/>
    <path d="M320 147L590 32" fill="none" stroke="var(--vp-c-text-1)" stroke-width="3"/>
    <g font-size="18" fill="var(--vp-c-text-2)">
      <text x="610" y="139">z</text><text x="331" y="29">f(z)</text><text x="329" y="169">0</text>
      <text x="73" y="133" fill="var(--vp-c-brand-1)">ReLU</text>
      <text x="73" y="208" fill="var(--vp-c-tip-1)">Leaky ReLU</text>
      <text x="434" y="101">两者重合</text>
    </g>
  </svg>
  <figcaption>图 13　两者在正半轴都原样传递输入，Leaky ReLU 在负半轴保留斜率。</figcaption>
</figure>

#### 7.2 导数与梯度传播

$$
\boxed{f'(z)=
\begin{cases}
1,&z>0,\\
\alpha,&z<0.
\end{cases}}
$$

当 $\alpha\ne 1$ 时，零点的左右导数不同，数学导数不存在。反向传播经过负半轴时，传来的梯度会乘以 $\alpha$。因此，只要传来的梯度非零，这一步仍能向前面的参数传递梯度。多次经过负半轴时，小斜率连乘仍可能让梯度明显衰减。

#### 7.3 PReLU（Parametric ReLU）

PReLU 使用同样的分段函数，把负半轴的斜率 $a$ 作为可训练参数。可以让多个单元共享一个斜率，也可以为不同单元或通道学习不同斜率。

$$
\boxed{f(z;a)=
\begin{cases}
z,&z\ge 0,\\
az,&z<0.
\end{cases}}
$$

正半轴的输出与 $a$ 无关，所以它对斜率的梯度贡献为零。负半轴的输出是 $az$，对斜率求导得到 $z$。设 $h=f(z;a)$，则单个激活值对 $a$ 的梯度贡献为

$$
\frac{\partial\mathcal L}{\partial a}
=\frac{\partial\mathcal L}{\partial h}\,
\begin{cases}
0,&z\ge 0,\\
z,&z<0.
\end{cases}
$$

同一个 $a$ 被多处使用时，将各处的梯度贡献按链式法则汇总，再和网络中的权重、偏置一起更新。用梯度下降时，更新为

$$
a_{\mathrm{new}}=a_{\mathrm{old}}-\eta\frac{\partial\mathcal L}{\partial a}.
$$

#### 7.4 ReLU、Leaky ReLU 与 PReLU 对比

| 对比 | ReLU | Leaky ReLU | PReLU |
| --- | --- | --- | --- |
| 正半轴斜率 | $1$ | $1$ | $1$ |
| 负半轴斜率 | $0$ | 固定的 $\alpha$ | 可学习的 $a$ |
| 额外可训练参数 | 无 | 无 | 有 |
| 负半轴的局部梯度倍率 | $0$ | $\alpha$ | $a$ |
| 对负输入的处理 | 输出零 | 按固定比例保留 | 按学到的比例缩放 |

### 8. Swish / SiLU 激活函数 {#silu-activation}

#### 8.1 数学表达

SiLU（Sigmoid Linear Unit）用 Sigmoid 的输出缩放输入本身。

$$
\boxed{\operatorname{SiLU}(z)=z\,\sigma(z)=\frac{z}{1+e^{-z}}}.
$$

更一般的 Swish 引入门控系数 $\beta$。当 $\beta=1$ 时，Swish 就是 SiLU。

$$
\operatorname{Swish}_\beta(z)=z\,\sigma(\beta z).
$$

#### 8.2 软门控

$$
\operatorname{SiLU}(z)=
\underbrace{z}_{\text{原始输入}}\times
\underbrace{\sigma(z)}_{\text{保留比例}},
\qquad
0<\sigma(z)<1.
$$

输入越大，保留比例越接近 $1$。输入越负，保留比例越接近 $0$。门控系数由同一个输入决定，并随输入连续变化，因此也可以把 SiLU 看作**平滑的自门控**。

#### 8.3 导数推导

对 $z\,\sigma(z)$ 用乘积法则，再代入 $\sigma'(z)=\sigma(z)(1-\sigma(z))$。

$$
\begin{aligned}
\operatorname{SiLU}'(z)
&=\sigma(z)+z\,\sigma'(z)\\
&=\boxed{\sigma(z)\bigl[1+z(1-\sigma(z))\bigr]}.
\end{aligned}
$$

第一项来自输入本身的变化，第二项来自保留比例随输入变化。

#### 8.4 函数形态与导数形态

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 219" role="img" aria-labelledby="silu-function-curve">
    <title id="silu-function-curve">曲线在负半轴先下降后上升，最低点的函数值约为负 0.278</title>
    <text x="60" y="20" fill="var(--vp-c-text-1)" font-size="18">SiLU 函数</text>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 121.20H620"/>
      <path d="M60 76.82H620"/>
      <path d="M60 32.44H620"/>
    </g>
    <path d="M60 165.58H620 M340 28V180" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60.00" y="202">-6</text>
      <text x="200.00" y="202">-3</text>
      <text x="340.00" y="202">0</text>
      <text x="480.00" y="202">3</text>
      <text x="620.00" y="202">6</text>
      <text x="642" y="202">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="170.58">0</text>
      <text x="49" y="126.20">2</text>
      <text x="49" y="81.82">4</text>
      <text x="49" y="37.44">6</text>
    </g>
    <polyline points="60.0,165.91 67.0,165.95 74.0,166.00 81.0,166.05 88.0,166.12 95.0,166.18 102.0,166.26 109.0,166.35 116.0,166.45 123.0,166.55 130.0,166.67 137.0,166.81 144.0,166.95 151.0,167.12 158.0,167.29 165.0,167.49 172.0,167.70 179.0,167.93 186.0,168.18 193.0,168.45 200.0,168.73 207.0,169.03 214.0,169.35 221.0,169.67 228.0,170.01 235.0,170.34 242.0,170.66 249.0,170.97 256.0,171.24 263.0,171.48 270.0,171.65 277.0,171.74 284.0,171.74 291.0,171.62 298.0,171.35 305.0,170.92 312.0,170.29 319.0,169.46 326.0,168.41 333.0,167.12 340.0,165.58 347.0,163.79 354.0,161.75 361.0,159.48 368.0,156.98 375.0,154.27 382.0,151.38 389.0,148.32 396.0,145.11 403.0,141.79 410.0,138.36 417.0,134.86 424.0,131.30 431.0,127.70 438.0,124.06 445.0,120.41 452.0,116.75 459.0,113.09 466.0,109.44 473.0,105.79 480.0,102.16 487.0,98.55 494.0,94.96 501.0,91.38 508.0,87.82 515.0,84.28 522.0,80.75 529.0,77.25 536.0,73.76 543.0,70.28 550.0,66.82 557.0,63.37 564.0,59.94 571.0,56.51 578.0,53.09 585.0,49.69 592.0,46.29 599.0,42.90 606.0,39.52 613.0,36.14 620.0,32.77" fill="none" stroke="var(--vp-c-tip-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M201 133L280.34 171.76" fill="none" stroke="var(--vp-c-tip-1)" stroke-width="1.4"/>
    <circle cx="280.34" cy="171.76" r="4.5" fill="var(--vp-c-tip-1)"/>
    <text x="96" y="126" fill="var(--vp-c-tip-1)" font-size="18">最小值约 −0.278</text>
  </svg>
  <svg viewBox="0 0 660 219" role="img" aria-labelledby="silu-derivative-curve">
    <title id="silu-derivative-curve">导数在部分负输入区间为负，在部分正输入区间大于一</title>
    <text x="60" y="20" fill="var(--vp-c-text-1)" font-size="18">SiLU 导数</text>
    <g stroke="var(--vp-c-divider)" stroke-width="1">
      <path d="M60 102.90H620"/>
      <path d="M60 47.83H620"/>
    </g>
    <path d="M60 157.97H620 M340 28V180" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.3"/>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="middle">
      <text x="60.00" y="202">-6</text>
      <text x="200.00" y="202">-3</text>
      <text x="340.00" y="202">0</text>
      <text x="480.00" y="202">3</text>
      <text x="620.00" y="202">6</text>
      <text x="642" y="202">z</text>
    </g>
    <g fill="var(--vp-c-text-2)" font-size="16" text-anchor="end">
      <text x="49" y="162.97">0</text>
      <text x="49" y="107.90">0.5</text>
      <text x="49" y="52.83">1</text>
    </g>
    <polyline points="60.0,159.33 67.0,159.50 74.0,159.69 81.0,159.90 88.0,160.14 95.0,160.40 102.0,160.69 109.0,161.00 116.0,161.35 123.0,161.73 130.0,162.15 137.0,162.59 144.0,163.08 151.0,163.59 158.0,164.14 165.0,164.71 172.0,165.31 179.0,165.91 186.0,166.52 193.0,167.12 200.0,167.68 207.0,168.17 214.0,168.58 221.0,168.86 228.0,168.97 235.0,168.85 242.0,168.44 249.0,167.67 256.0,166.48 263.0,164.79 270.0,162.52 277.0,159.61 284.0,155.99 291.0,151.63 298.0,146.50 305.0,140.63 312.0,134.06 319.0,126.87 326.0,119.18 333.0,111.13 340.0,102.90 347.0,94.67 354.0,86.62 361.0,78.93 368.0,71.74 375.0,65.16 382.0,59.29 389.0,54.17 396.0,49.81 403.0,46.19 410.0,43.28 417.0,41.01 424.0,39.32 431.0,38.13 438.0,37.36 445.0,36.95 452.0,36.83 459.0,36.93 466.0,37.21 473.0,37.62 480.0,38.12 487.0,38.68 494.0,39.27 501.0,39.88 508.0,40.49 515.0,41.08 522.0,41.66 529.0,42.20 536.0,42.72 543.0,43.20 550.0,43.65 557.0,44.06 564.0,44.44 571.0,44.79 578.0,45.11 585.0,45.40 592.0,45.66 599.0,45.89 606.0,46.11 613.0,46.30 620.0,46.47" fill="none" stroke="var(--vp-c-warning-1)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>

  </svg>
  <figcaption>图 14　SiLU 的函数值与导数。两图使用相同的横轴范围。</figcaption>
</figure>

SiLU 在整个实数域上平滑可导。它在负半轴先降后升，最小值约为 $-0.278$，出现在 $z\approx-1.278$，因此整体是非单调的。部分正输入对应的导数略大于 $1$。

#### 8.5 对输出与梯度的影响

SiLU 为有限的负输入保留负输出。整个负半轴中，导数只在最低点处为零，但当输入非常负时仍会趋近于零。正输入很大时，输出接近 $z$，导数接近 $1$，因此输出在正半轴没有饱和上限。与只需比较的 ReLU 相比，SiLU 还要计算 Sigmoid 和乘积。

### 9. GELU 激活函数 {#gelu-activation}

#### 9.1 数学表达

GELU（Gaussian Error Linear Unit，高斯误差线性单元）用标准正态分布的累积分布函数 $\Phi$ 对输入加权。

$$
\boxed{\operatorname{GELU}(z)=z\,\Phi(z)},\qquad
\Phi(z)=\frac{1}{\sqrt{2\pi}}\int_{-\infty}^{z}e^{-t^2/2}\,\mathrm dt.
$$

#### 9.2 从概率角度理解 GELU

给定输入 $z$，设 $Z\sim\mathcal N(0,1)$。想象用 $Z$ 作为一个随机阈值，当 $Z\le z$ 时保留整个输入，其余情况输出零。保留输入的概率就是 $\Phi(z)$。

$$
\Phi(z)=\Pr(Z\le z),\qquad
\mathbb E_Z\!\left[z\,\mathbf{1}_{\{Z\le z\}}\right]=z\,\Phi(z).
$$

GELU 直接计算这个期望值。越大的输入对应越高的保留比例，在 $z=0$ 处门控系数为 $1/2$。

#### 9.3 导数推导

累积分布函数 $\Phi$ 的导数是标准正态概率密度 $\phi$。对 $z\,\Phi(z)$ 使用乘积法则，得到

$$
\phi(z)=\frac{1}{\sqrt{2\pi}}e^{-z^2/2},\qquad
\boxed{\operatorname{GELU}'(z)=\Phi(z)+z\,\phi(z)}.
$$

#### 9.4 常用近似计算

精确形式也可以通过误差函数计算。常见的 Tanh 近似为

$$
\begin{aligned}
u&=\sqrt{\frac{2}{\pi}}\left(z+0.044715z^3\right),\\
\operatorname{GELU}(z)&\approx\frac{z}{2}\bigl[1+\tanh(u)\bigr].
\end{aligned}
$$

另一种较简洁的近似采用 Sigmoid 门控。它的形式就是 $\beta=1.702$ 的 Swish。

$$
\operatorname{GELU}(z)\approx z\,\sigma(1.702z).
$$

#### 9.5 GELU、SiLU 与 ReLU 的对比

三种激活都可以写成**输入乘以门控系数**。ReLU 的系数只取 $0$ 或 $1$，SiLU 和 GELU 的系数随输入连续变化。

$$
\begin{aligned}
\operatorname{ReLU}(z)&=z\,\mathbf{1}_{\{z>0\}},\\
\operatorname{SiLU}(z)&=z\,\sigma(z),\\
\operatorname{GELU}(z)&=z\,\Phi(z).
\end{aligned}
$$

| 激活函数 | 门控函数 | 门控方式 |
| --- | --- | --- |
| ReLU | 阶跃函数 | 硬门控 |
| SiLU | Sigmoid | 平滑软门控 |
| GELU | 标准正态分布的 CDF | 平滑软门控 |

GELU 用于 BERT、GPT-2 和 ViT 等 Transformer 架构。实际效果取决于网络结构、训练设置和任务。

### 10. 门控激活 GLU 与 SwiGLU {#glu-and-swiglu}

#### 10.1 GLU（Gated Linear Unit）

传统 MLP 的隐藏层先计算一次仿射变换，再应用激活函数 $h=\sigma(Wx+b)$。GLU 对同一个输入 $x$ 使用两组独立的参数，分别得到信息向量 $u$ 和门控向量 $g$。

$$
u=W_u x+b_u,\qquad g=\sigma(W_g x+b_g).
$$

$$
\boxed{h=u\odot g}.
$$

其中，$\odot$ 表示逐元素相乘，两条分支输出的维度相同。经典 GLU 使用 Sigmoid 生成 $g$，所以每个 $g_i$ 都可以解释为对应信息分量 $u_i$ 的保留比例。SiLU 中同一个数既是被缩放的输入，也用于计算比例。GLU 则分别学习两条投影。

#### 10.2 SwiGLU

SwiGLU 将门控分支的 Sigmoid 换成 Swish，下面用 $\beta=1$ 的 SiLU，并采用无偏置形式。

$$
\boxed{h=(W_u x)\odot\operatorname{SiLU}(W_g x)}.
$$

两个投影都将输入映射到相同的隐藏维度。相乘后的 $h$ 再通过 $W_d$ 投影为 FFN 的输出。

$$
\boxed{y=W_d\!\left[(W_u x)\odot\operatorname{SiLU}(W_g x)\right]}.
$$

这里的 SiLU 门控值可以为负，也可以大于 $1$，因此乘法既可以缩小某些分量，也可以放大或改变其符号。

<figure class="neural-network-figure">
  <svg viewBox="0 0 660 447" role="img" aria-labelledby="swiglu-ffn-diagram-title">
    <title id="swiglu-ffn-diagram-title">传统 FFN 先投影、激活，再投影输出。SwiGLU FFN 将输入投影到两条分支，对门控分支应用 SiLU，再与信息分支逐元素相乘后投影输出。</title>
    <path d="M294 42V429" stroke="var(--vp-c-divider)"/>
    <g fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.7">
      <path d="M150 103V131 M150 173V201 M150 243V317 M150 359V387"/>
      <path d="M487 103V116 H406V131 M487 116H574V131 M406 173V201 M406 243V279H466 M574 173V279H508 M487 300V317 M487 359V387"/>
    </g>
    <g fill="var(--vp-c-text-1)" text-anchor="middle" font-size="19">
      <text x="150" y="29" font-weight="650">传统 FFN</text>
      <text x="487" y="29" font-weight="650">SwiGLU FFN</text>
    <rect x="55" y="61" width="190" height="42" rx="9" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="150" y="88">输入 x</text>
    <rect x="55" y="131" width="190" height="42" rx="9" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-divider)"/>
    <text x="150" y="158">投影 W₁</text>
    <rect x="55" y="201" width="190" height="42" rx="9" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="150" y="228">激活函数</text>
    <rect x="55" y="317" width="190" height="42" rx="9" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-divider)"/>
    <text x="150" y="344">输出投影 W₂</text>
    <rect x="55" y="387" width="190" height="42" rx="9" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)"/>
    <text x="150" y="414">输出 y</text>
    <rect x="412" y="61" width="150" height="42" rx="9" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="487" y="88">输入 x</text>
    <rect x="340" y="131" width="132" height="42" rx="9" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-divider)"/>
    <text x="406" y="158">门控 Wg</text>
    <rect x="508" y="131" width="132" height="42" rx="9" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-divider)"/>
    <text x="574" y="158">信息 Wu</text>
    <rect x="340" y="201" width="132" height="42" rx="9" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="406" y="228">SiLU</text>
    <rect x="412" y="317" width="150" height="42" rx="9" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-divider)"/>
    <text x="487" y="344">输出投影 Wd</text>
    <rect x="412" y="387" width="150" height="42" rx="9" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)"/>
    <text x="487" y="414">输出 y</text>
      <circle cx="487" cy="279" r="21" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)"/>
      <text x="487" y="287" font-size="26">⊙</text>
    </g>
  </svg>
  <figcaption>图 15　传统 FFN 在一条分支上计算激活。SwiGLU FFN 将两条分支的结果逐元素相乘，再做输出投影。</figcaption>
</figure>

### 11. Softmax 激活函数 {#softmax-activation}

#### 11.1 数学表达

Softmax 把整个分数向量映射为概率向量。设网络输出 $C$ 个类别分数，记为 $\boldsymbol z=(z_1,\ldots,z_C)^\top$。这些归一化前的分数称为 logits。

$$
\boxed{p_i=\operatorname{Softmax}(\boldsymbol z)_i
=\frac{e^{z_i}}{\sum_{j=1}^{C}e^{z_j}}}.
$$

当 $C\ge 2$ 且 logits 都是有限值时，$0<p_i<1$，并且 $\sum_{i=1}^{C}p_i=1$。每个输出共用同一个分母，因此一个 logit 的改变会影响整组概率。在多分类中，$p_i$ 表示第 $i$ 类的预测概率。在 Attention 中，同样的归一化可用于把一组注意力分数转换成权重。

#### 11.2 Softmax 与 Sigmoid 的联系

当只有两个类别时，分子和分母同除以 $e^{z_1}$，第一类概率可以改写为

$$
p_1=\frac{e^{z_1}}{e^{z_1}+e^{z_2}}
=\frac{1}{1+e^{z_2-z_1}}
=\sigma(z_1-z_2).
$$

因此，二分类 Softmax 等价于对两个 logit 的**差**做 Sigmoid 变换，第二类概率为 $1-p_1$。

#### 11.3 具有温度系数的 Softmax {#temperature-softmax}

在取指数前，将所有 logits 同时除以一个正数 $T$。这个 $T$ 称为**温度系数**。

$$
\boxed{p_i(T)=\operatorname{Softmax}(\boldsymbol z/T)_i
=\frac{\exp(z_i/T)}{\sum_{j=1}^{C}\exp(z_j/T)}},
\qquad T>0.
$$

温度控制概率分布的集中程度。比较任意两个类别时，相同的归一化分母可以约去。

$$
\frac{p_i(T)}{p_j(T)}=\exp\!\left(\frac{z_i-z_j}{T}\right).
$$

- **$T=1$** 时就是普通 Softmax。
- **$0<T<1$** 时，logit 的差距被放大，概率更集中在分数较高的类别上。若最高分唯一，$T\to 0^+$ 时该类别的概率趋近于 $1$。若最高分并列，概率在并列的最高分类别间均分。
- **$T>1$** 时，logit 的差距被缩小，概率更平坦。$T\to+\infty$ 时，各类别概率都趋近于 $1/C$。

只要 $T>0$，概率排序就与原始 logit 排序一致。因此，取最大概率类别时预测类别保持一致。按概率采样时，温度会改变各类别被抽中的机会。

**大语言模型如何使用温度**

生成文本时，模型每一步都会为词表中的候选 token 输出一组 logits。解码器先将 logits 除以温度 $T$，再做 Softmax，并按所得概率抽取下一个 token。选中的 token 会加入上下文，影响后续步骤的 logits。

- **低温 $0<T<0.3$**。高概率 token 更容易被选中，输出通常更稳定，也容易出现重复措辞。可作为事实问答、代码生成和技术文档撰写的起点。答案是否正确仍取决于模型和上下文。
- **中温 $0.3\le T<0.7$**。在常见续写和多样性之间取折中，可用于日常对话、邮件和常规文案。
- **较高温度 $0.7\le T<2$**。相对于更低的温度，低概率候选更有机会被选中，输出通常更多样，连贯性也可能下降。可用于创意写作和头脑风暴。

这些区间用于理解和试调，实际效果取决于模型、任务及其他采样设置。公式要求 $T>0$。如果某个接口将 `temperature=0` 定义为贪心解码，它会直接选最高分的 token。

### 12. 输出层激活函数的选择 {#output-layer-activations}

输出层的激活函数由**预测任务的类型、输出值的取值范围和损失函数**共同决定。隐藏层可以使用 ReLU、SiLU 等函数学习表征，输出层则根据任务把最后的分数转换成所需的预测值。

| 任务类型 | 输出层激活函数 | 常用损失函数 | 应用场景 |
| --- | --- | --- | --- |
| 普通回归 | Linear（恒等映射） | MSE、MAE、Huber | 房价预测、需求预测 |
| 正值回归 | Softplus | MSE、MAE | 时间、距离预测 |
| 区间回归 | Sigmoid（可缩放） | MSE、MAE | 比例预测 |
| 对称区间回归 | Tanh（可缩放） | MSE、MAE | 连续动作控制 |
| 二分类 | Sigmoid | Binary Cross Entropy | 是否违约 |
| 多分类 | Softmax | Cross Entropy | 手写数字识别 |
| 多标签分类 | 逐标签 Sigmoid | Binary Cross Entropy | 图片多标签识别 |

对于回归，Softplus $\log(1+e^z)$ 将输出限制在 $(0,+\infty)$。若输出须落在 $(a,b)$，可以用 $a+(b-a)\sigma(z)$。若输出须落在对称区间 $(-c,c)$，可以用 $c\tanh(z)$。

对于分类，若每个样本只属于一个类别，Softmax 让各类别概率之和为 $1$。若多个标签可以同时成立，就对每个标签分别使用 Sigmoid，各标签的概率无需加总为 $1$。表中写的是预测时的输出映射。若损失函数直接接收 logits 并在内部完成相应计算，训练时应直接传入 logits。

## 第三节 神经网络的数学原理与训练机制 {#training-loop}

训练神经网络时，我们先初始化参数，再对训练数据重复四个步骤。设 $\theta$ 代表所有可训练参数，$\mathcal B$ 是当前批次，大小为 $B$。

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 434" role="img" aria-labelledby="training-cycle-title">
    <title id="training-cycle-title">神经网络训练循环。前向传播、损失计算、反向传播和参数更新依次进行，更新后进入下一次迭代。</title>
    <rect x="24" y="16" width="554" height="84" rx="13" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)" stroke-width="1.4"/>
    <circle cx="65" cy="58" r="23" fill="var(--vp-c-brand-1)" opacity=".12"/>
    <text x="65" y="65" text-anchor="middle" fill="var(--vp-c-brand-1)" font-size="19" font-weight="700">01</text>
    <text x="104" y="50" fill="var(--vp-c-brand-1)" font-size="22" font-weight="700">前向传播 <tspan font-size="18">（Forward Propagation）</tspan></text>
    <text x="104" y="78" fill="var(--vp-c-text-1)" font-size="20">根据当前参数计算预测结果</text>
    <rect x="24" y="122" width="554" height="84" rx="13" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)" stroke-width="1.4"/>
    <circle cx="65" cy="164" r="23" fill="var(--vp-c-warning-1)" opacity=".12"/>
    <text x="65" y="171" text-anchor="middle" fill="var(--vp-c-warning-1)" font-size="19" font-weight="700">02</text>
    <text x="104" y="156" fill="var(--vp-c-warning-1)" font-size="22" font-weight="700">损失计算 <tspan font-size="18">（Loss Computation）</tspan></text>
    <text x="104" y="184" fill="var(--vp-c-text-1)" font-size="20">衡量预测值与真实值之间的差异</text>
    <rect x="24" y="228" width="554" height="84" rx="13" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)" stroke-width="1.4"/>
    <circle cx="65" cy="270" r="23" fill="var(--vp-c-tip-1)" opacity=".12"/>
    <text x="65" y="277" text-anchor="middle" fill="var(--vp-c-tip-1)" font-size="19" font-weight="700">03</text>
    <text x="104" y="262" fill="var(--vp-c-tip-1)" font-size="22" font-weight="700">反向传播 <tspan font-size="18">（Backpropagation）</tspan></text>
    <text x="104" y="290" fill="var(--vp-c-text-1)" font-size="20">计算损失函数对各参数的梯度</text>
    <rect x="24" y="334" width="554" height="84" rx="13" fill="var(--vp-c-important-soft)" stroke="var(--vp-c-important-1)" stroke-width="1.4"/>
    <circle cx="65" cy="376" r="23" fill="var(--vp-c-important-1)" opacity=".12"/>
    <text x="65" y="383" text-anchor="middle" fill="var(--vp-c-important-1)" font-size="19" font-weight="700">04</text>
    <text x="104" y="368" fill="var(--vp-c-important-1)" font-size="22" font-weight="700">参数更新 <tspan font-size="18">（Parameter Update）</tspan></text>
    <text x="104" y="396" fill="var(--vp-c-text-1)" font-size="20">利用优化算法更新权重和偏置</text>
    <g fill="none" stroke="var(--vp-c-text-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M301 100v22 l-6 -7 m6 7 l6 -7 M301 206v22 l-6 -7 m6 7 l6 -7 M301 312v22 l-6 -7 m6 7 l6 -7"/>
      <path d="M578 376H617V58H578" stroke-dasharray="6 5"/>
      <path d="M587 51l-9 7 9 7"/>
    </g>
  </svg>
  <figcaption>图 16　神经网络训练的四步循环。虚线表示用更新后的参数开始下一次迭代。</figcaption>
</figure>

### 1. 前向传播 {#forward-propagation}

#### 1.1 前向传播的基本思想

给定输入 $x$ 和当前参数 $\theta$，前向传播按网络结构逐层计算，最终得到预测 $\hat y=f_\theta(x)$。对一个有 $L$ 个计算层的 MLP，这里用 $\theta=\{W^{(1)},b^{(1)},\ldots,W^{(L)},b^{(L)}\}$ 表示各层的权重和偏置。

从 $h^{(0)}=x$ 开始，第 $\ell$ 层先算仿射变换，再应用激活函数。

$$
\boxed{z^{(\ell)}=W^{(\ell)}h^{(\ell-1)}+b^{(\ell)}},
\qquad
\boxed{h^{(\ell)}=\sigma_\ell(z^{(\ell)})}.
$$

将每层的两步计算记为函数 $f_\ell$，整个网络就是这些函数的复合。最后一层的输出为

$$
\hat y=h^{(L)}=(f_L\circ f_{L-1}\circ\cdots\circ f_1)(x).
$$

#### 1.2 矩阵维度如何匹配？

以某个全连接层为例，输入有 $n_{\mathrm{in}}$ 个特征，输出有 $n_{\mathrm{out}}$ 个分量。将单样本输入 $x$ 写成列向量时，

$$
\underbrace{z}_{n_{\mathrm{out}}\times1}
=\underbrace{W}_{n_{\mathrm{out}}\times n_{\mathrm{in}}}
 \underbrace{x}_{n_{\mathrm{in}}\times1}
+\underbrace{b}_{n_{\mathrm{out}}\times1}.
$$

矩阵乘法要求 $W$ 的列数等于 $x$ 的行数。乘积 $Wx$ 的形状为 $n_{\mathrm{out}}\times1$，与偏置 $b$ 一致。

<figure class="neural-network-figure">
  <svg viewBox="0 0 600 194" role="img" aria-labelledby="forward-dimensions-title">
    <title id="forward-dimensions-title">二乘三权重矩阵乘三维列向量，加二维偏置，得到二维列向量</title>
    <g text-anchor="middle" fill="var(--vp-c-text-1)" font-size="22">
      <text x="90" y="27">W</text><text x="230" y="27">x</text><text x="366" y="27">b</text><text x="510" y="27">z</text>
      <text x="175" y="80">×</text><text x="298" y="80">+</text><text x="437" y="80">=</text>
      <text x="90" y="147">2 × 3</text><text x="230" y="147">3 × 1</text><text x="366" y="147">2 × 1</text><text x="510" y="147">2 × 1</text>
    </g>
    <g stroke-width="1.5">
      <path d="M48 42h26v24H48z M77 42h26v24H77z M106 42h26v24h-26z M48 70h26v24H48z M77 70h26v24H77z M106 70h26v24h-26z" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
      <path d="M217 42h26v24h-26z M217 70h26v24h-26z M217 98h26v24h-26z" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
      <path d="M353 42h26v24h-26z M353 70h26v24h-26z" fill="var(--vp-c-warning-soft)" stroke="var(--vp-c-warning-1)"/>
      <path d="M497 42h26v24h-26z M497 70h26v24h-26z" fill="var(--vp-c-important-soft)" stroke="var(--vp-c-important-1)"/>
    </g>
    <path d="M115 154v8h90v-8" fill="none" stroke="var(--vp-c-brand-1)" stroke-width="2"/>
    <text x="160" y="185" text-anchor="middle" fill="var(--vp-c-brand-1)" font-size="18">内维度 3 匹配</text>
  </svg>
  <figcaption>图 17　全连接层的仿射计算。每个小格表示矩阵或向量中的一个元素。</figcaption>
</figure>

ReLU 等逐元素激活只改变元素的值，因此 $\operatorname{shape}(\operatorname{ReLU}(z))=\operatorname{shape}(z)$。

#### 1.3 从单样本到 Batch

训练集 $\mathcal D=\{(x_i,y_i)\}_{i=1}^N$ 有 $N$ 个样本。若每个样本有 $D$ 个特征，可以把本批次的 $B$ 个样本按行堆叠。

$$
X=\begin{bmatrix}
x_1^\top\\
x_2^\top\\
\vdots\\
x_B^\top
\end{bmatrix}\in\mathbb R^{B\times D}.
$$

同一批次的样本共享同一组权重和偏置，每一行对应一个样本。将单样本公式 $Wx_i+b$ 转置，得到 $x_i^\top W^\top+b^\top$。把所有行一起计算，就可以把多次矩阵与向量的乘法合并为一次矩阵乘法，更充分地利用 CPU 或 GPU 的矩阵运算能力。

$$
Z=XW^\top+\mathbf 1_B b^\top,\qquad
Z\in\mathbb R^{B\times n_{\mathrm{out}}}.
$$

这里 $D=n_{\mathrm{in}}$，$\mathbf 1_B$ 是长度为 $B$ 的全 1 列向量，因此每一行都加同一个 $b^\top$。对普通全连接层，前向传播中的批次维度 $B$ 保持不变，各层改变的是每个样本的特征维度。

$$
(B,n_0)\longrightarrow(B,n_1)
\longrightarrow\cdots\longrightarrow(B,n_L).
$$

#### 1.4 Batch、Step 和 Epoch

| 概念 | 含义 |
| --- | --- |
| Batch | 一次参与计算的一组样本 |
| Batch Size | 每批的样本数，最后一批可能较小 |
| Iteration / Step | 一次训练迭代，通常包括前向传播、损失计算、反向传播和参数更新 |
| Epoch | 对训练数据集完成一轮遍历 |

若有 $1000$ 个训练样本，Batch Size 设为 $128$，并保留最后一批，则 $1000=7\times128+104$。一个 Epoch 会处理 $8$ 个 Batch，最后一批包含 $104$ 个样本。

### 2. 损失函数 {#neural-network-loss}

#### 2.1 什么是损失函数？

设监督学习训练集为 $\mathcal D=\{(x_i,y_i)\}_{i=1}^N$，其中 $x_i$ 是输入，$y_i$ 是真实值。网络用当前参数 $\theta$ 前向计算，得到预测 $\hat y_i=f_\theta(x_i)$。损失函数把真实值和预测值映射为一个标量。

$$
\boxed{\ell(y_i,\hat y_i)}
$$

这个标量衡量模型在该样本上的预测误差。回归任务可以用平方误差，分类任务可以用交叉熵。实际进行一次训练迭代时，通常对当前批次 $\mathcal B$ 内的单样本损失取平均。

$$
\mathcal L_{\mathcal B}(\theta)
=\frac{1}{B}\sum_{i\in\mathcal B}\ell\bigl(y_i,f_\theta(x_i)\bigr),
\qquad B=|\mathcal B|.
$$

#### 2.2 从损失函数到训练目标

对整个训练集取平均，得到经验风险，也就是模型在训练集上的平均损失。训练希望找到使它最小的参数。

$$
J(\theta)=\frac{1}{N}\sum_{i=1}^N\ell\bigl(y_i,f_\theta(x_i)\bigr),
\qquad \theta^*\in\arg\min_\theta J(\theta).
$$

若考虑正则化，在平均损失上加上正则项 $R(\theta)$，用 $\lambda\ge 0$ 控制它的强度。

$$
J(\theta)=\frac{1}{N}\sum_{i=1}^N\ell\bigl(y_i,f_\theta(x_i)\bigr)
+\lambda R(\theta).
$$

平均损失衡量预测表现，正则项则对参数施加额外约束，例如惩罚过大的权重。在小批量训练中，每步用当前批次的平均损失估计训练集上的平均损失，并在有正则化时加上同一个正则项。

#### 2.3 损失函数如何指导参数更新？

以前向计算得到的损失为起点，反向传播计算它对当前参数的梯度。以梯度下降为例，设 $\theta_t$ 为第 $t$ 步的参数，$\eta$ 为学习率。

$$
\boxed{\theta_{t+1}=\theta_t-\eta\nabla_\theta J(\theta_t)}.
$$

小批量训练时，用当前批次目标的梯度进行这一步。**损失函数规定了要优化什么，负梯度给出梯度下降在当前位置的更新方向，学习率控制更新幅度。**

#### 2.4 MSE（均方误差）

设单样本的预测残差为 $e=\hat y-y$。MSE 对所有样本的平方误差取平均。

$$
\ell_{\mathrm{MSE}}(e)=e^2,\qquad
\boxed{J_{\mathrm{MSE}}=\frac1N\sum_{i=1}^{N}(\hat y_i-y_i)^2}.
$$

因为 $\partial e/\partial\hat y=1$，单样本损失对预测值的导数为

$$
\frac{\partial\ell_{\mathrm{MSE}}}{\partial\hat y}
=\frac{\mathrm d(e^2)}{\mathrm de}\frac{\partial e}{\partial\hat y}
=2e=2(\hat y-y).
$$

对整个数据集取平均后，每个预测值对应的梯度为

$$
\boxed{\frac{\partial J_{\mathrm{MSE}}}{\partial\hat y_i}
=\frac2N(\hat y_i-y_i)}.
$$

残差的绝对值越大，损失的增长越快，输出梯度的绝对值也越大。因此，大残差样本会带来较大的输出梯度。

#### 2.5 MAE（平均绝对误差）

MAE 对所有样本的绝对误差取平均。

$$
\ell_{\mathrm{MAE}}(e)=|e|=
\begin{cases}
e,&e\ge0,\\
-e,&e<0,
\end{cases}
\qquad
\boxed{J_{\mathrm{MAE}}=\frac1N\sum_{i=1}^{N}|\hat y_i-y_i|}.
$$

$$
\frac{\partial\ell_{\mathrm{MAE}}}{\partial\hat y}
=\begin{cases}
1,&\hat y>y,\\
-1,&\hat y<y,
\end{cases}
=\operatorname{sign}(\hat y-y)\quad(\hat y\ne y).
$$

在 $\hat y=y$ 时，左右导数分别是 $-1$ 和 $1$，次梯度集合为 $[-1,1]$。反向传播可以在该点取 $0$。非零残差的单样本输出梯度绝对值恒为 $1$，因此大残差不会进一步放大这一级梯度。最终参数梯度还取决于网络内部的链式求导。

#### 2.6 Huber Loss

Huber 损失用阈值 $\delta>0$ 划分残差范围。小残差用二次函数，大残差用线性增长的函数。

$$
\boxed{\ell_\delta(e)=
\begin{cases}
\frac12e^2,&|e|\le\delta,\\
\delta\left(|e|-\frac12\delta\right),&|e|>\delta.
\end{cases}}
$$

**为什么线性段是这个形式？** 设线性段为 $a|e|+c$。为了让它在 $e=\delta$ 处与二次段平滑连接，需要函数值和一阶导数都相等。

$$
\frac12\delta^2=a\delta+c,\qquad \delta=a.
$$

代入得到 $a=\delta$、$c=-\frac12\delta^2$。由于两段都关于原点对称，$e=-\delta$ 处也满足同样的连接条件。

**对预测值求导**。由于 $e=\hat y-y$，对 $\hat y$ 的导数与对 $e$ 的导数相同。

$$
\boxed{\frac{\partial\ell_\delta}{\partial\hat y}=
\begin{cases}
-\delta,& e<-\delta,\\
e,& |e|\le\delta,\\
\delta,& e>\delta.
\end{cases}}
$$

这可以写成 $\operatorname{clip}(e,-\delta,\delta)$。小残差时，梯度随残差线性变化。超过阈值后，单样本的输出梯度绝对值被限制为 $\delta$。数据集上的 Huber 损失是各样本损失的平均。

#### 2.7 MSE、MAE 与 Huber 的对比

| 对比维度 | MSE | MAE | Huber |
| --- | --- | --- | --- |
| 损失增长 | 平方增长 | 线性增长 | 小残差平方增长，大残差线性增长 |
| 单样本输出梯度 | $2e$ | 非零残差时为 $\pm1$ | 截断在 $[-\delta,\delta]$ 内 |
| 零残差处可导 | 是 | 否 | 是 |
| 对大残差的敏感性 | 较高 | 较低 | 由 $\delta$ 调节 |
| 最优常数预测 | 均值 | 中位数 | Huber 位置估计 |
| 额外超参数 | 无 | 无 | $\delta$ |
| 典型应用 | 普通回归 | 含异常值的回归 | 鲁棒回归、目标检测中的边界框回归 |

#### 2.8 为什么 MSE 对应均值，MAE 对应中位数？

先限定模型**对所有样本预测同一个常数 $c$**。对 MSE 的目标求导，

$$
\frac{\mathrm d}{\mathrm dc}\frac1N\sum_i(c-y_i)^2
=\frac2N\sum_i(c-y_i)=2(c-\bar y).
$$

令导数为零，得到 $c=\bar y$。目标是严格凸的二次函数，因此均值是唯一的最优常数。

对于 MAE，若把 $c$ 向右移动一点，左侧样本到 $c$ 的距离会增大，右侧样本到 $c$ 的距离会减小。远离样本取值时，斜率正好是两侧样本数量之差除以 $N$。

$$
\frac{\mathrm d}{\mathrm dc}\frac1N\sum_i|c-y_i|
=\frac{\#\{i:y_i<c\}-\#\{i:y_i>c\}}{N}
\quad(c\notin\{y_i\}).
$$

因此，最优位置要让严格落在 $c$ 左边和右边的样本各自都不超过一半，这正是中位数的条件。若样本数为偶数，排序后中间两个值之间的任意点都能达到最小 MAE。

#### 2.9 分类损失的基础：信息量与信息熵 {#classification-loss}

分类模型通常输出各类别的概率。要理解为什么分类损失常用负对数，先从单个事件的信息量出发。设事件 $x$ 发生的概率为 $p(x)>0$，它的自信息量为

$$
\boxed{I(x)=-\log p(x)}.
$$

概率越小，事件发生时提供的信息越多。必然事件的概率为 $1$，信息量为零。对于两个独立事件，联合概率等于各自概率的乘积，取负对数后，信息量就可以相加。

$$
I(x,y)=-\log[p(x)p(y)]=I(x)+I(y).
$$

对一个有 $K$ 种可能结果的离散分布 $P=(p_1,\ldots,p_K)$，按真实概率对自信息量取期望，就得到**香农信息熵**。

$$
\boxed{H(P)=\mathbb E_{x\sim P}[-\log P(x)]
=-\sum_{i=1}^{K}p_i\log p_i}.
$$

这里用自然对数，并按极限约定 $0\log 0=0$。信息熵满足 $0\le H(P)\le\log K$。当概率全部集中在一个类别时取最小值 $0$，均匀分布时取最大值 $\log K$。

#### 2.10 交叉熵（Cross Entropy）

设 $P=(p_1,\ldots,p_K)$ 是真实分布，$Q=(q_1,\ldots,q_K)$ 是模型预测分布。事件仍按 $P$ 发生，但用模型给出的概率 $q_i$ 计算每次观测的负对数，再按 $P$ 取平均。

$$
\boxed{H(P,Q)=\mathbb E_{x\sim P}[-\log Q(x)]
=-\sum_{i=1}^{K}p_i\log q_i}.
$$

式中 **$p_i$ 决定第 $i$ 类出现的频率，$q_i$ 决定模型为这次出现付出多少损失**。在理想编码的解释中，这等于数据来自 $P$、按 $Q$ 分配码长时的平均信息量。若 $p_i>0$ 而 $q_i=0$，交叉熵为正无穷。

附图中 $P=(0.7,0.2,0.1)$，$Q=(0.5,0.3,0.2)$。两次计算使用相同的权重 $P$，对数内分别使用 $P$ 和 $Q$。

$$
\begin{aligned}
H(P)&=-0.7\log 0.7-0.2\log 0.2-0.1\log 0.1\\
&\approx 0.801819,\\
H(P,Q)&=-0.7\log 0.5-0.2\log 0.3-0.1\log 0.2\\
&\approx 0.886941.
\end{aligned}
$$

#### 2.11 KL 散度与交叉熵的关系

KL 散度（Kullback–Leibler Divergence，也称相对熵）度量用 $Q$ 近似 $P$ 时增加的平均信息量。将对数中的比值拆开，可以得到

$$
\begin{aligned}
D_{\mathrm{KL}}(P\|Q)
&=\sum_{i:p_i>0}p_i\log\frac{p_i}{q_i}\\
&=\sum_{i:p_i>0}p_i\log p_i
  -\sum_{i:p_i>0}p_i\log q_i\\
&=H(P,Q)-H(P).
\end{aligned}
$$

$$
\boxed{H(P,Q)=H(P)+D_{\mathrm{KL}}(P\|Q)}.
$$

KL 散度总是非负，且仅在 $P=Q$ 时为零。方向也很重要，交换 $P$ 与 $Q$ 一般会改变结果。上面的数值算例中，额外的平均信息量约为 $0.085122$。

监督学习中，目标分布 $P$ 固定，预测分布 $Q_\theta$ 随模型参数改变。由于 $H(P)$ 与 $\theta$ 无关，两个目标只差一个常数。

$$
\boxed{\arg\min_\theta H(P,Q_\theta)
=\arg\min_\theta D_{\mathrm{KL}}(P\|Q_\theta)}.
$$

#### 2.12 交叉熵如何用于分类训练？

**多分类交叉熵。** 对单个样本，若真实类别为 $c$，把目标表示成 one-hot 向量 $y$，其中 $y_c=1$，其余分量为 $0$。令 $q_i$ 为 Softmax 输出，则

$$
\ell(y,Q)=-\sum_{i=1}^{K}y_i\log q_i=-\log q_c.
$$

因此，模型给正确类别的概率越高，损失越小。对批次中所有样本的损失取平均，就得到用于反向传播的标量。

#### 2.13 二元交叉熵（BCE） {#binary-cross-entropy}

**二分类的概率表达**

设真实标签 $y\in\{0,1\}$，最后一个隐藏层输出向量 $h$。输出层先算一个 logit $z$，再用 Sigmoid 将它转换成正类概率 $\hat y$。

$$
z=w^\top h+b,\qquad
\hat y=\sigma(z)=\frac{1}{1+e^{-z}}.
$$

给定输入 $x$，模型对标签 $Y$ 的预测是参数为 $\hat y$ 的伯努利分布。

$$
P_\theta(Y=1\mid x)=\hat y,\qquad
P_\theta(Y=0\mid x)=1-\hat y.
$$

**从交叉熵推导 BCE**

按「正类、负类」的顺序，单个训练样本的目标向量为 $P=(y,1-y)$，预测分布为 $Q=(\hat y,1-\hat y)$。将两者代入交叉熵定义，得到

$$
\boxed{\ell_{\mathrm{BCE}}(y,\hat y)
=-y\log\hat y-(1-y)\log(1-\hat y)}.
$$

**BCE 的函数形态**

$$
\ell_{\mathrm{BCE}}(y,\hat y)=
\begin{cases}
-\log\hat y,&y=1,\\
-\log(1-\hat y),&y=0.
\end{cases}
$$

两种情况下，损失都是模型分给真实类别的概率的负对数。真实类别的预测概率越接近 $1$，损失越接近 $0$。该概率趋近于 $0$ 时，损失趋向正无穷。多标签分类可对每个标签分别计算 BCE，再汇总各标签的损失。

#### 2.14 Sigmoid 与 BCE 的联合求导 {#sigmoid-bce-gradient}

<figure class="neural-network-figure">
  <svg viewBox="0 0 440 270" role="img" aria-labelledby="bce-chain-title">
    <title id="bce-chain-title">从 logit 经 Sigmoid 得到正类概率，再结合真实标签计算二元交叉熵</title>
    <g stroke="var(--vp-c-divider)">
      <rect x="108" y="8" width="224" height="62" rx="10" fill="var(--vp-c-brand-soft)"/>
      <rect x="108" y="99" width="224" height="62" rx="10" fill="var(--vp-c-tip-soft)"/>
      <rect x="24" y="190" width="392" height="68" rx="10" fill="var(--vp-c-warning-soft)"/>
    </g>
    <path d="M220 70v25 l-5 -6 m5 6 l5 -6 M220 161v25 l-5 -6 m5 6 l5 -6" fill="none" stroke="var(--vp-c-text-2)" stroke-width="1.6"/>
    <g text-anchor="middle" fill="var(--vp-c-text-1)" font-size="19">
      <text x="220" y="32" font-weight="650">Logit</text>
      <text x="220" y="56">z = wᵀh + b</text>
      <text x="220" y="123" font-weight="650">Sigmoid</text>
      <text x="220" y="147">ŷ = σ(z)</text>
      <text x="220" y="215" font-weight="650">Binary Cross Entropy</text>
      <text x="220" y="241">ℓ = −y log ŷ − (1 − y) log(1 − ŷ)</text>
    </g>
  </svg>
  <figcaption>图 18　二分类输出层从 logit 到损失的计算链。</figcaption>
</figure>

**第一步，对预测概率求导。**

$$
\frac{\partial\ell}{\partial\hat y}
=-\frac{y}{\hat y}+\frac{1-y}{1-\hat y}
=\frac{\hat y-y}{\hat y(1-\hat y)}.
$$

**第二步，乘上 Sigmoid 的导数。** 根据链式法则，

$$
\frac{\partial\ell}{\partial z}
=\frac{\partial\ell}{\partial\hat y}
 \frac{\partial\hat y}{\partial z}
=\frac{\hat y-y}{\hat y(1-\hat y)}
 \cdot\hat y(1-\hat y).
$$

分母与 Sigmoid 导数中的因子相消，得到**损失对 logit 的梯度等于预测概率减去真实标签**。

$$
\boxed{\frac{\partial\ell}{\partial z}=\hat y-y}.
$$

**第三步，继续传到权重和偏置。** 由 $z=w^\top h+b$ 可知，$\nabla_w z=h$，$\partial z/\partial b=1$。因此

$$
\boxed{\nabla_w\ell=(\hat y-y)h},\qquad
\boxed{\frac{\partial\ell}{\partial b}=\hat y-y}.
$$

对于单个样本，若 $y=1$，logit 梯度为负，沿负梯度方向调整 $z$ 会提高正类概率。若 $y=0$，梯度为正，沿负梯度方向调整 $z$ 会降低正类概率。

#### 2.15 多分类交叉熵（Categorical Cross Entropy） {#categorical-cross-entropy}

**每个样本只属于一个类别。** 设共有 $K$ 个互斥类别，输出层为每个类别给出一个 logit $z_k$。Softmax 将这组分数转为预测概率 $q_k$，所有类别的概率之和为 $1$。

$$
q_k=\frac{e^{z_k}}{\sum_{j=1}^{K}e^{z_j}}.
$$

如果真实类别为 $c$，它的 one-hot 标签满足 $y_c=1$，其余 $y_k=0$。把标签向量与预测概率代入交叉熵，只有真实类别对应的一项保留下来。

$$
\boxed{\ell_{\mathrm{CCE}}(y,q)
=-\sum_{k=1}^{K}y_k\log q_k=-\log q_c}.
$$

**损失只显式读取 $q_c$，但 $q_c$ 的分母包含所有类别的 logits。** 因此，模型若提高某个错误类别的分数，真实类别的概率就会下降，损失随之增大。硬标签既可以用 one-hot 向量表示，也可以直接用类别索引 $c$ 表示。直接使用索引的形式常称为 Sparse Categorical Cross Entropy，两种写法计算的是同一个损失。

#### 2.16 Softmax 与 CCE 的联合求导 {#softmax-cce-gradient}

先将 Softmax 代入交叉熵。利用 $\sum_k y_k=1$，可把分母产生的对数项合并。

$$
\begin{aligned}
\ell
&=-\sum_{k=1}^{K}y_k
  \left(z_k-\log\sum_{j=1}^{K}e^{z_j}\right)\\
&=-\sum_{k=1}^{K}y_k z_k+\log\sum_{j=1}^{K}e^{z_j}.
\end{aligned}
$$

对第 $k$ 个 logit 求导。第一项给出 $-y_k$，第二项给出该类别的 Softmax 概率。

$$
\boxed{\frac{\partial\ell}{\partial z_k}
=-y_k+\frac{e^{z_k}}{\sum_{j=1}^{K}e^{z_j}}
=q_k-y_k}.
$$

真实类别的梯度是 $q_c-1$。沿负梯度调整 logits 时，真实类别的分数会上升。其余类别的梯度为 $q_k$，分数会下降，且模型越倾向某个错误类别，该类别受到的下调信号就越强。

若输出层为 $z=Wh+b$，其中 $h$ 是上一层的输出，链式法则给出

$$
\nabla_W\ell=(q-y)h^\top,\qquad
\nabla_b\ell=q-y.
$$

上面是单样本梯度。对批次损失取平均时，再对批次内各样本的参数梯度取平均。**CCE 配合 Softmax 处理类别互斥的任务。** 若多个标签可同时成立，则对每个标签分别用 Sigmoid 和 BCE。

#### 2.17 从最大似然估计看损失函数 {#loss-and-likelihood}

给定输入 $x_i$，模型为真实标签 $y_i$ 指定条件概率或概率密度 $p_\theta(y_i\mid x_i)$。在样本给定输入后相互独立的假设下，最大化这些观测的联合似然，等价于最小化平均负对数似然。

$$
\arg\max_\theta\prod_{i=1}^{N}p_\theta(y_i\mid x_i)
=\arg\min_\theta\left[-\frac1N\sum_{i=1}^{N}\log p_\theta(y_i\mid x_i)\right].
$$

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 504" role="img" aria-labelledby="loss-likelihood-title">
    <title id="loss-likelihood-title">最大似然估计等价于最小化负对数似然。回归分支包括高斯分布与 MSE、拉普拉斯分布与 MAE、Huber 型分布与 Huber 损失。分类分支包括伯努利分布与 BCE、类别分布与多分类交叉熵。</title>
    <path d="M320 74V91 M320 153V168H163V184 M320 168H477V184 M44 230V456 M44 284H62 M44 370H62 M44 456H62 M358 230V370 M358 284H376 M358 370H376" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.5"/>
    <g text-anchor="middle" font-size="21" fill="var(--vp-c-text-1)">
    <rect x="105" y="12" width="430" height="62" rx="11" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-text-3)"/>
    <text x="320" y="38.5">Maximum Likelihood Estimation</text>
    <text x="320" y="61.5" font-weight="650">最大似然估计</text>
    <rect x="105" y="91" width="430" height="62" rx="11" fill="var(--vp-c-important-soft)" stroke="var(--vp-c-important-1)"/>
    <text x="320" y="117.5">Negative Log-Likelihood</text>
    <text x="320" y="140.5" font-weight="650">负对数似然</text>
    <rect x="24" y="184" width="278" height="46" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="163" y="214" font-weight="650">回归任务</text>
    <rect x="338" y="184" width="278" height="46" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="477" y="214" font-weight="650">分类任务</text>
    <rect x="62" y="248" width="240" height="72" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="279.5">高斯分布</text>
    <text x="182" y="302.5" font-weight="650">MSE</text>
    <rect x="62" y="334" width="240" height="72" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="365.5">拉普拉斯分布</text>
    <text x="182" y="388.5" font-weight="650">MAE</text>
    <rect x="62" y="420" width="240" height="72" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="451.5">Huber 型分布</text>
    <text x="182" y="474.5" font-weight="650">Huber Loss</text>
    <rect x="376" y="248" width="240" height="72" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="496" y="279.5">伯努利分布</text>
    <text x="496" y="302.5" font-weight="650">BCE</text>
    <rect x="376" y="334" width="240" height="72" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="496" y="365.5">类别分布</text>
    <text x="496" y="388.5" font-weight="650">Categorical CE</text>
    </g>
  </svg>
  <figcaption>图 19　不同的条件分布对应不同的负对数似然。</figcaption>
</figure>

对于回归，若高斯分布的方差固定，负对数似然中随预测变化的部分与平方误差成正比。若拉普拉斯分布的尺度固定，这部分与绝对误差成正比。Huber 损失也可对应一种残差密度 $p(e)\propto\exp[-\ell_\delta(e)]$，其中阈值 $\delta$ 固定。对于分类，观测标签的负对数似然在伯努利分布下是 BCE，在类别分布下是多分类交叉熵。

#### 2.18 输出层激活函数与损失函数的选择 {#output-loss-pairing}

先看预测值需要满足什么约束，再看训练时要怎样衡量误差。回归可以根据输出范围选择恒等映射或 Softplus，并根据大残差的影响选择损失。分类要判断标签是否互斥，再选择对应的概率映射与交叉熵。

<figure class="neural-network-figure">
  <svg viewBox="0 0 640 464" role="img" aria-labelledby="output-loss-pairing-title">
    <title id="output-loss-pairing-title">回归输出与损失。普通回归用 Linear 配 MSE 或 MAE，鲁棒回归用 Linear 配 Huber 或 MAE，正值回归用 Softplus 配 MSE 或 MAE。二分类用 Sigmoid 配 BCE，互斥多分类用 Softmax 配 Categorical CE，多标签分类用逐标签 Sigmoid 配 BCE。</title>
    <path d="M320 65V84H163V101 M320 84H477V101 M44 147V409 M44 205H62 M44 307H62 M44 409H62 M358 147V409 M358 205H376 M358 307H376 M358 409H376" fill="none" stroke="var(--vp-c-text-3)" stroke-width="1.5"/>
    <g text-anchor="middle" font-size="21" fill="var(--vp-c-text-1)">
    <rect x="105" y="12" width="430" height="53" rx="11" fill="var(--vp-c-bg-soft)" stroke="var(--vp-c-text-3)"/>
    <text x="320" y="45.5" font-weight="650">预测任务类型</text>
    <rect x="24" y="101" width="278" height="46" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="163" y="131" font-weight="650">回归</text>
    <rect x="338" y="101" width="278" height="46" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="477" y="131" font-weight="650">分类</text>
    <rect x="62" y="162" width="240" height="86" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="189">普通回归</text>
    <text x="182" y="212">Linear</text>
    <text x="182" y="235" font-weight="650">MSE / MAE</text>
    <rect x="62" y="264" width="240" height="86" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="291">鲁棒回归</text>
    <text x="182" y="314">Linear</text>
    <text x="182" y="337" font-weight="650">Huber / MAE</text>
    <rect x="62" y="366" width="240" height="86" rx="11" fill="var(--vp-c-brand-soft)" stroke="var(--vp-c-brand-1)"/>
    <text x="182" y="393">正值回归</text>
    <text x="182" y="416">Softplus</text>
    <text x="182" y="439" font-weight="650">MSE / MAE</text>
    <rect x="376" y="162" width="240" height="86" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="496" y="189">二分类</text>
    <text x="496" y="212">Sigmoid</text>
    <text x="496" y="235" font-weight="650">BCE</text>
    <rect x="376" y="264" width="240" height="86" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="496" y="291">互斥多分类</text>
    <text x="496" y="314">Softmax</text>
    <text x="496" y="337" font-weight="650">Categorical CE</text>
    <rect x="376" y="366" width="240" height="86" rx="11" fill="var(--vp-c-tip-soft)" stroke="var(--vp-c-tip-1)"/>
    <text x="496" y="393">多标签分类</text>
    <text x="496" y="416">逐标签 Sigmoid</text>
    <text x="496" y="439" font-weight="650">BCE</text>
    </g>
  </svg>
  <figcaption>图 20　按预测任务选择输出映射与损失函数。</figcaption>
</figure>

### 3. 反向传播

从这个标量损失出发，沿计算图从输出层往前应用链式法则，得到损失对各层权重和偏置的梯度。

$$
g=\nabla_\theta\mathcal L_{\mathcal B}(\theta).
$$

梯度描述当前参数变化对损失的局部影响。反向传播计算并保存这些梯度，供下一步使用。

### 4. 参数更新

优化器读取梯度并更新参数。以普通梯度下降为例，$\eta>0$ 是学习率。

$$
\theta_{\mathrm{new}}=\theta-\eta g.
$$

完成一次参数更新算一个训练步（step）。接着取下一批数据，用更新后的参数重新前向计算。训练集完整遍历一次称为一个轮次（epoch），通常包含多个训练步。
