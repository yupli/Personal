---
pageClass: ml-notes
---

# 第五章 神经网络的数学原理与训练机制

## 第一节 神经网络的训练流程 {#training-loop}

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
  <figcaption>图 1　神经网络训练的四步循环。虚线表示用更新后的参数开始下一次迭代。</figcaption>
</figure>

### 1. 前向传播

将输入 $x_i$ 传入网络，用当前参数 $\theta$ 逐层计算，得到模型输出 $\hat y_i$。

$$
\hat y_i=f_\theta(x_i).
$$

### 2. 损失计算

用单样本损失 $\ell(\hat y_i,y_i)$ 衡量输出和真实标签的差异，再对当前批次取平均，得到一个标量。回归可以用平方误差，分类可以用交叉熵。

$$
\mathcal L_{\mathcal B}(\theta)
=\frac{1}{B}\sum_{i\in\mathcal B}\ell\bigl(f_\theta(x_i),y_i\bigr).
$$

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
