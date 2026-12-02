---
pageClass: ml-notes
---

# 第二章 集成学习

## 第一节 个体集成 {#individual-learners-and-ensembles}

### 1. 集成学习的结构

**集成学习**（ensemble learning）先训练一组**个体学习器**，再按一定策略合并它们的预测。个体学习器是用学习算法训练得到的模型，例如一棵决策树或一个支持向量机（SVM）。分类可用投票，回归可对预测取平均，也可以为各学习器设置不同权重。

- **同质集成**中的个体由同一种算法训练，例如集成多棵决策树。此时，个体学习器也称为**基学习器**。
- **异质集成**中的个体由不同算法训练，例如把决策树和支持向量机的预测结合起来。

### 2. 个体学习器要「好而不同」

集成多个学习器，常能获得比单个学习器更好的泛化性能。要让集成有效，个体学习器既要有一定的**准确性**，也要有**多样性**。例如，几棵决策树若总在同一批样本上出错，投票很难纠正这些错误。如果它们经常错在不同样本上，其他树的正确预测就有机会纠正个别树的错误。

### 3. 串行生成与并行生成

- **串行生成**。个体学习器之间有较强依赖，后续学习器的训练取决于前面学习器的结果，必须按顺序训练。代表方法是 **Boosting**。例如，后续模型可以重点学习前面模型预测较差的样本。
- **并行生成**。训练一个个体学习器时，无需等待其他学习器的训练结果，因此可以同时训练多个学习器。代表方法是 **Bagging** 和**随机森林**。

## 第二节 Boosting {#boosting}

**Boosting** 串行训练基学习器。先用初始训练集训练第一个学习器，再根据已有模型的表现，决定下一轮需要重点修正什么。重复至预设的轮数 $T$，最后把各轮预测加权组合。常见方法的区别在于，每一轮怎样确定修正方向。

<figure class="boosting-map">
  <div class="boosting-map__root"><strong>Boosting</strong></div>
  <ul class="boosting-map__branches">
    <li>
      <div class="boosting-map__node">
        <strong>AdaBoost</strong>
        <small>调整样本权重</small>
      </div>
      <ul class="boosting-map__children">
        <li><strong>AdaBoost.M1</strong> <small>分类</small></li>
        <li><strong>AdaBoost.R2</strong> <small>回归</small></li>
      </ul>
    </li>
    <li>
      <div class="boosting-map__node">
        <strong>Gradient Boosting</strong>
        <small>按损失的负梯度逐轮修正</small>
      </div>
      <ul class="boosting-map__children">
        <li>
          <strong>GBDT</strong> <small>以决策树为基学习器</small>
          <ul class="boosting-map__children">
            <li id="xgboost">XGBoost</li>
            <li id="lightgbm">LightGBM</li>
            <li>CatBoost</li>
          </ul>
        </li>
      </ul>
    </li>
  </ul>
  <figcaption>图 1　Boosting 的两种思路与代表方法</figcaption>
</figure>

AdaBoost 和 Gradient Boosting 都采用**前向分步加法模型**。每一轮训练一个新的基学习器，把它加到已有的集成模型上。

$$
F_t(x)=F_{t-1}(x)+a_t h_t(x).
$$

- $F_{t-1}(x)$ 是前 $t-1$ 个学习器组成的集成模型。
- $h_t(x)$ 是第 $t$ 轮新训练的基学习器，$a_t$ 是它的组合系数。
- $F_t(x)$ 是加入新学习器后得到的集成模型。

### 1. 从整体迭代流程理解 {#boosting-example}

<figure class="boosting-flow">
  <section class="boosting-flow__card" aria-label="AdaBoost 训练流程">
    <strong>AdaBoost</strong>
    <ol>
      <li>原始训练数据<span>(xᵢ, yᵢ, wᵢ⁽¹⁾)</span></li>
      <li>训练学习器<span>h₁(x)</span></li>
      <li><strong>更新样本权重</strong><span>wᵢ⁽¹⁾ → wᵢ⁽²⁾</span></li>
      <li>训练学习器<span>h₂(x)</span></li>
      <li><strong>再次更新样本权重</strong><span>wᵢ⁽²⁾ → wᵢ⁽³⁾</span></li>
      <li>训练学习器<span>h₃(x)</span></li>
    </ol>
    <small>标签相同，每轮更新样本权重。</small>
  </section>
  <section class="boosting-flow__card" aria-label="Gradient Boosting 训练流程">
    <strong>Gradient Boosting</strong>
    <ol>
      <li>初始化模型<span>F₀(x)</span></li>
      <li>拟合初始负梯度<span>h₁(x)</span></li>
      <li><strong>更新预测，重新计算负梯度</strong><span>rᵢ⁽¹⁾ → rᵢ⁽²⁾</span></li>
      <li>拟合新的负梯度<span>h₂(x)</span></li>
      <li><strong>再次更新预测和负梯度</strong><span>rᵢ⁽²⁾ → rᵢ⁽³⁾</span></li>
      <li>拟合新的负梯度<span>h₃(x)</span></li>
    </ol>
    <small>原始标签相同，每轮更新拟合目标。</small>
  </section>
  <figcaption>图 2　两种方法怎样进入下一轮</figcaption>
</figure>

### 2. AdaBoost 的迭代过程 {#adaboost-example}

#### 2.1 初始化训练数据

四个训练样本的真实标签依次为 $+1,-1,+1,-1$。每个样本的初始权重都是 $D_1(i)=1/4$。下面用两棵示例分类树的预测演示权重怎样更新。

#### 2.2 第一轮迭代

##### Step 1. 训练第一个基学习器

使用原始标签和初始样本权重训练分类树 $h_1$。

| 样本 | 真实标签 | 第一棵树 | 初始权重 |
| --- | ---: | ---: | ---: |
| 1 | +1 | +1 | 1/4 |
| 2 | −1 | −1 | 1/4 |
| 3 | +1 | **−1（错）** | 1/4 |
| 4 | −1 | −1 | 1/4 |

##### Step 2. 计算加权错误率

加权错误率是错分样本的权重之和。本轮只有样本 3 被错分。

$$
\epsilon_1=\sum_{i:\,h_1(x_i)\ne y_i}D_1(i)=\tfrac14.
$$

##### Step 3. 计算学习器的组合系数

错误率越低，投票权越大。

$$
\begin{aligned}
\alpha_t&=\tfrac12\log\frac{1-\epsilon_t}{\epsilon_t},\\
\alpha_1&=\tfrac12\log3\approx0.5493.
\end{aligned}
$$

此时，$F_1(x)\approx0.5493h_1(x)$。

##### Step 4. 更新样本权重

分对时权重乘 $e^{-\alpha_t}$，分错时乘 $e^{\alpha_t}$。最后除以 $Z_t$，使权重总和为 1。

$$
D_{t+1}(i)=\frac{D_t(i)e^{-\alpha_t y_i h_t(x_i)}}{Z_t}.
$$

这一轮，三个分对样本的权重先各变为约 $0.1443$，样本 3 变为约 $0.4330$。归一化后，三个分对样本各占 $1/6$，样本 3 独占 $1/2$。

<figure class="boosting-weights boosting-weight-change">
  <ul class="boosting-weights__legend">
    <li>每组上行是更新前，下行是更新后</li>
  </ul>
  <div class="boosting-weight-change__row">
    <strong>样本 1</strong>
    <div class="boosting-weight-change__pair">
      <div><span style="width: 50%"></span>25%</div>
      <div><span style="width: 33.333%"></span>16.7%</div>
    </div>
  </div>
  <div class="boosting-weight-change__row">
    <strong>样本 2</strong>
    <div class="boosting-weight-change__pair">
      <div><span style="width: 50%"></span>25%</div>
      <div><span style="width: 33.333%"></span>16.7%</div>
    </div>
  </div>
  <div class="boosting-weight-change__row">
    <strong>样本 3</strong>
    <div class="boosting-weight-change__pair">
      <div><span style="width: 50%"></span>25%</div>
      <div><span class="sample-3" style="width: 100%"></span>50%</div>
    </div>
  </div>
  <div class="boosting-weight-change__row">
    <strong>样本 4</strong>
    <div class="boosting-weight-change__pair">
      <div><span style="width: 50%"></span>25%</div>
      <div><span style="width: 33.333%"></span>16.7%</div>
    </div>
  </div>
  <figcaption>图 3　第一轮更新前后的样本权重</figcaption>
</figure>

#### 2.3 第二轮迭代

##### Step 1. 训练新的基学习器

第一棵树留在集成里。第二棵树仍用原始特征和标签训练，现在**样本 3 的权重占一半**。假设新树分对了样本 3，但错分了样本 2。

| 样本 | 真实标签 | 第 2 轮训练权重 | 第二棵树 |
| --- | ---: | ---: | ---: |
| 1 | +1 | 1/6 | +1 |
| 2 | −1 | 1/6 | **+1（错）** |
| 3 | +1 | 1/2 | +1 |
| 4 | −1 | 1/6 | −1 |

##### Step 2. 计算加权错误率与组合系数

只有样本 2 被错分，因此 $\epsilon_2=1/6$，$\alpha_2=\tfrac12\log 5\approx0.8047$。

##### Step 3. 更新集成模型

$$
F_2(x)=\alpha_1h_1(x)+\alpha_2h_2(x).
$$

样本 3 的两次投票是 $-1$ 和 $+1$。代入后，集成分数约为 $-0.5493+0.8047=0.2554$，所以样本 3 被判为正类。

##### Step 4. 再次更新样本权重

样本 2 这次被分错，下一轮的权重升到 $50\%$。

<figure class="boosting-weights">
  <ul class="boosting-weights__legend">
    <li><span class="sample-1"></span>样本 1</li><li><span class="sample-2"></span>样本 2</li><li><span class="sample-3"></span>样本 3</li><li><span class="sample-4"></span>样本 4</li>
  </ul>
  <div class="boosting-weights__row">
    <strong>第 1 轮前</strong>
    <div class="boosting-weights__bar" role="img" aria-label="样本 1 至 4 的权重各为 25%">
      <span class="sample-1" style="flex:25">25%</span><span class="sample-2" style="flex:25">25%</span><span class="sample-3" style="flex:25">25%</span><span class="sample-4" style="flex:25">25%</span>
    </div>
  </div>
  <div class="boosting-weights__row">
    <strong>第 2 轮前</strong>
    <div class="boosting-weights__bar" role="img" aria-label="样本 1 至 4 的权重依次为六分之一、六分之一、二分之一、六分之一">
      <span class="sample-1" style="flex:1">16.7%</span><span class="sample-2" style="flex:1">16.7%</span><span class="sample-3" style="flex:3">50%</span><span class="sample-4" style="flex:1">16.7%</span>
    </div>
  </div>
  <div class="boosting-weights__row">
    <strong>第 3 轮前</strong>
    <div class="boosting-weights__bar" role="img" aria-label="样本 1 至 4 的权重依次为 10%、50%、30%、10%">
      <span class="sample-1" style="flex:1">10%</span><span class="sample-2" style="flex:5">50%</span><span class="sample-3" style="flex:3">30%</span><span class="sample-4" style="flex:1">10%</span>
    </div>
  </div>
  <figcaption>图 4　多轮迭代中的样本权重</figcaption>
</figure>

#### 2.4 第三轮及后续迭代

如果继续训练，第三棵树就使用图中的第 3 轮权重。重复上述过程，最后对所有学习器加权投票，取集成分数的符号。

$$
\hat y(x)=\operatorname{sign}\!\left(\sum_{t=1}^{T}\alpha_t h_t(x)\right).
$$

### 3. Gradient Boosting 的迭代过程 {#gradient-boosting-example}

#### 3.1 初始化训练数据与集成模型

这次用四个样本做回归。$x$ 依次为 $1,2,3,4$，真实值为 $2,4,8,10$。取平方损失 $\ell(y,F)=\tfrac12(y-F)^2$，最小化初始损失的常数是标签均值 $F_0=6$。此时集成只有这个常数，还没有树。下文用只切一次的回归树，学习率为 $\eta=0.5$。

#### 3.2 第一轮迭代

##### Step 1. 计算当前损失的负梯度

平方损失对预测值的导数是 $F-y$，所以负梯度就是残差。正残差表示预测偏低，负残差表示预测偏高。

$$
r_{t,i}=y_i-F_{t-1}(x_i).
$$

| $x$ | 真值 $y$ | 初始预测 $F_0$ | 残差 $r_1$ |
| ---: | ---: | ---: | ---: |
| 1 | 2 | 6 | −4 |
| 2 | 4 | 6 | −2 |
| 3 | 8 | 6 | +2 |
| 4 | 10 | 6 | +4 |

##### Step 2. 构造这轮的训练数据

特征仍是 $1,2,3,4$。第一棵回归树拟合表格最后一列，也就是 $-4,-2,+2,+4$。

##### Step 3. 训练第一棵回归树

用平方误差拟合残差，最优切分在 $x=2.5$。左叶输出 $-4,-2$ 的均值 $-3$，右叶输出 $2,4$ 的均值 $3$。

<figure class="boosting-map boosting-tree">
  <div class="boosting-map__root"><strong>分裂条件</strong> x ≤ 2.5</div>
  <ul class="boosting-map__branches">
    <li><div class="boosting-map__node">左叶 · 样本 1、2<small>输出 −3</small></div></li>
    <li><div class="boosting-map__node">右叶 · 样本 3、4<small>输出 +3</small></div></li>
  </ul>
  <figcaption>图 5　第一棵回归树及两个叶子的输出</figcaption>
</figure>

##### Step 4. 更新集成模型

将树的输出乘 $0.5$ 后加到已有预测。左边两个样本的预测降到 4.5，右边两个升到 7.5。

$$
F_1(x)=6+0.5h_1(x).
$$

| $x$ | 真值 | 初始预测 $F_0$ | 新树 $h_1$ | 第 1 轮后 $F_1$ |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 2 | 6 | −3 | 4.5 |
| 2 | 4 | 6 | −3 | 4.5 |
| 3 | 8 | 6 | +3 | 7.5 |
| 4 | 10 | 6 | +3 | 7.5 |

#### 3.3 第二轮迭代

##### Step 1. 基于当前集成重新计算负梯度

用整个集成 $F_1$ 计算新残差。初始预测和第一棵树的修正都已经计入，新目标为 $-2.5,-0.5,+0.5,+2.5$。

##### Step 2. 拟合新残差

三个候选切分的残差平方和依次是 $14/3,4,14/3$。仍在 $x=2.5$ 切分，左右叶的输出变成 $-1.5$ 和 $+1.5$。

##### Step 3. 再次更新集成模型

$$
\begin{aligned}
F_2(x)&=F_1(x)+0.5h_2(x)\\
      &=6+0.5h_1(x)+0.5h_2(x).
\end{aligned}
$$

| $x$ | 第 1 轮后 $F_1$ | 第 2 轮残差 | 新树 $h_2$ | 第 2 轮后 $F_2$ |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 4.5 | −2.5 | −1.5 | 3.75 |
| 2 | 4.5 | −0.5 | −1.5 | 3.75 |
| 3 | 7.5 | +0.5 | +1.5 | 8.25 |
| 4 | 7.5 | +2.5 | +1.5 | 8.25 |

#### 3.4 第三轮及后续迭代

第三棵树拟合 $y-F_2$。第 1 个样本的修正目标从 $-4$ 变成 $-2.5$，再变成 $-1.75$，因为当前预测一步步靠近了真实值 2。重复这个过程，得到最终模型。

$$
F_T(x)=F_0(x)+\eta\sum_{t=1}^{T}h_t(x).
$$

### 4. 总结对比 {#boosting-comparison}

- **AdaBoost 调整每个样本的训练权重。** 真实标签继续作为训练目标。样本 3 从占 25% 的普通样本，变成下一轮占 50% 的重点样本。各树按自己的投票权投票。
- **Gradient Boosting 更新每个样本的拟合目标。** 新树拟合当前集成的负梯度。平方损失下，这个目标就是残差。各树给出数值修正，逐轮加到当前预测上。
