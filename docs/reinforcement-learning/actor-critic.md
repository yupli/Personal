---
pageClass: rl-summary
---

# 第 10 课 · Actor–Critic 方法

## 导读 · 从估计梯度到稳定训练 {#actor-critic-roadmap}

第 9 课用完整回合的回报更新策略。本课接着问：如果用一个可学习的 Critic 给 Actor 提供反馈，怎样估计这个反馈、怎样用它更新策略，又怎样让两者稳定地一起训练？

- **第 1–3 节 · 从 QAC 到 A2C。** 先建立 Actor 与 Critic 的分工，再推导 baseline、一步 TD 和多步优势估计。
- **第 4–5 节 · TRPO 与 PPO。** 有了优势估计，再问怎样控制一次策略更新的幅度。
- **第 6–7 节 · Off-policy 与 DPG。** 先看怎样用行为策略收集的经验更新目标策略，再推导连续动作下的确定性梯度。
- **第 8–10 节 · DDPG、TD3 与 SAC。** 从经验回放和目标网络出发，依次解决连续控制中的价值高估与探索问题。

## 1. Introduction {#introduction}

<div class="td-slide">
<div class="td-slide-title">Actor–Critic · Policy Gradient 与 Value Estimation</div>
<div class="td-slide-body">

**Actor–Critic** 仍属于 **policy gradient methods**。它把策略梯度与基于价值的方法结合起来，用价值估计为策略梯度更新提供反馈。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">What Are “Actor” and “Critic”?</div>
<div class="td-slide-body">

- **Actor · Policy Update**。Actor 表示并更新策略 $\pi_\theta$。智能体在状态 $s$ 下按这个策略选择动作，所以称它为 actor。
- **Critic · Policy Evaluation / Value Estimation**。Critic 通过估计价值来评估当前策略。例如，动作价值 $q_{\pi_\theta}(s,a)$ 衡量在 $s$ 采取 $a$、随后按当前策略行动的期望回报。Critic 提供这样的评价，所以得名。

Actor 用当前策略与环境交互，Critic 从交互经验中评估该策略，Actor 再用评价结果更新策略参数。

</div>
</div>

上一课的 REINFORCE 用完整回合中的实际折扣回报估计动作价值。Actor–Critic 则可以用 Critic 学到的价值估计来构造策略更新。[第 9 课 · REINFORCE Algorithm](policy-gradient.md#reinforce-algorithm)

## 2. The Simplest Actor–Critic (QAC) {#qac}

接着第 9 课的 REINFORCE 看，Actor 仍用对数策略梯度改进策略。QAC 改的是**给梯度加权的信号**：把完整回合的回报换成 Critic 用一步 TD 学到的 $q(s,a,w)$，收到一条转移后就可以更新。

### 2.1 From Policy Gradient to Actor and Critic {#qac-policy-gradient}

<div class="td-slide">
<div class="td-slide-title">Review · 从目标函数到随机梯度更新</div>
<div class="td-slide-body">

1. **Objective**。用标量 $J(\theta)$ 衡量策略表现，例如平均状态价值 $\bar v_\pi$ 或长期平均奖励 $\bar r_\pi$。
2. **Gradient ascent**。用 $\eta$ 表示归一化后的状态分布，令 $Z$ 为归一化前的权重总和，$\pi_t=\pi_{\theta_t}$ 为当前策略。在策略梯度等式成立时，动作价值的定义随目标而定。[第 9 课 · Gradients of the Metrics](policy-gradient.md#gradients-of-the-metrics)

$$
\begin{aligned}
\theta_{t+1}
&=\theta_t+\alpha\nabla_\theta J(\theta_t)\\
&=\theta_t+\alpha Z\,\mathbb E_{S\sim\eta,\,A\sim\pi_t(\cdot\mid S)}
\!\left[\nabla_\theta\ln\pi(A\mid S,\theta_t)\,q_{\pi_t}(S,A)\right].
\end{aligned}
$$

3. **Stochastic gradient ascent**。用抽到的 $(s_t,a_t)$ 代替期望中的随机变量，再用 $q_t(s_t,a_t)$ 估计未知的动作价值。以下沿用课件记法，把固定的正比例因子 $Z$ 并入步长。

$$
\theta_{t+1}
=\theta_t+\alpha\,\nabla_\theta\ln\pi(a_t\mid s_t,\theta_t)\,q_t(s_t,a_t).
$$

执行这条策略更新的是 **Actor**。估计 $q_t(s,a)$ 的算法是 **Critic**。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">How to Estimate the Action Value?</div>
<div class="td-slide-body">

- **Monte Carlo learning**。用完整回合的折扣回报 $G_t$ 估计 $q_{\pi_t}(s_t,a_t)$。上一课的 **REINFORCE** 就是这种 Monte Carlo policy gradient。
- **Temporal-difference learning**。用即时奖励和下一状态动作对的价值估计构造目标。QAC 的 Critic 用一步 TD，因此收到一条转移就可以更新。

</div>
</div>

### 2.2 QAC Algorithm {#qac-algorithm}

<figure>
  <img src="./resources/actor-critic/qac-pseudocode.webp" alt="课件原版 QAC 伪代码。每个回合内按当前策略采样动作和下一动作，先执行 Critic 的价值更新，再用更新后的动作价值执行 Actor 的策略更新。" width="1588" height="910" loading="lazy">
</figure>

<div class="td-slide">
<div class="td-slide-title">Critic (Value Update) · Sarsa with Function Approximation</div>
<div class="td-slide-body">

第 $t$ 步在 $s_t$ 执行按策略选出的 $a_t$，观察 $r_{t+1}$ 和 $s_{t+1}$。若下一状态未终止，按课件在更新 $\theta_t$ 前从 $\pi(\cdot\mid s_{t+1},\theta_t)$ 抽取 $a_{t+1}$，形成 Sarsa 的一步 TD 目标。

$$
\begin{aligned}
\delta_t&=r_{t+1}+\gamma q(s_{t+1},a_{t+1},w_t)-q(s_t,a_t,w_t),\\
w_{t+1}&=w_t+\alpha_w\,\delta_t\,\nabla_w q(s_t,a_t,w_t).
\end{aligned}
$$

$w$ 是动作价值函数的参数，$\alpha_w$ 是 Critic 的学习率。半梯度更新只对当前预测 $q(s_t,a_t,w_t)$ 求导。终止转移的目标只取 $r_{t+1}$。[第 8 课 · Sarsa with Function Approximation](value-function-approximation.md#approximate-control)

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Actor (Policy Update) · 用更新后的动作价值</div>
<div class="td-slide-body">

课件先更新 Critic，再用 $q(s_t,a_t,w_{t+1})$ 对当前策略的 log-policy 梯度加权。$\alpha_\theta$ 是 Actor 的学习率。

$$
\theta_{t+1}
=\theta_t+\alpha_\theta\,\nabla_\theta\ln\pi(a_t\mid s_t,\theta_t)\,
q(s_t,a_t,w_{t+1}).
$$

QAC 中的 **Q** 指 Critic 学习动作价值 $q(s,a,w)$。Actor 的梯度由该动作价值加权，TD error $\delta_t$ 用于 Critic 的更新。

</div>
</div>

### 2.3 Why Is QAC On-policy? {#qac-on-policy}

<div class="td-slide">
<div class="td-slide-title">Remarks · 同一策略负责采样和学习</div>
<div class="td-slide-body">

- **On-policy**。这里的策略梯度期望本身按当前策略的状态访问分布和动作概率加权，所以用当前策略与环境交互。Critic 的 Sarsa 目标也用从该策略抽取的下一动作，评估的就是 Actor 正在改进的策略。
- **Exploration**。若 Actor 用 softmax 等随机策略，直接按动作概率采样就能探索，课件算法因此可以省去额外的 $\varepsilon$-greedy 动作选择。
- **Actor–Critic 的基本结构**。Critic 从新转移估计价值，Actor 用估计结果改进策略。沿用这套结构，可以更换价值估计方式或用不同的信号给策略梯度加权，得到其他 Actor–Critic 算法。

</div>
</div>

## 3. Advantage Actor–Critic (A2C) {#a2c}

QAC 用动作的绝对价值给梯度加权。A2C 先减去当前状态的平均水平 $v_\pi(s)$，让 Actor 根据动作**比平均水平好多少**来更新。接下来还能用一步 TD error 估计这个差值，因此 Critic 只需学习状态价值。

从 QAC 扩展到 A2C 时，课件先引入 **baseline**，目的是降低梯度估计的方差。

### 3.1 Baseline Invariance {#baseline-invariance}

<div class="td-slide">
<div class="td-slide-title">Baseline Invariance</div>
<div class="td-slide-body">

固定当前策略 $\pi=\pi_{\theta_t}$。设 $S\sim\eta$，$A\sim\pi(\cdot\mid S)$，记 $g(S,A)=\nabla_\theta\ln\pi(A\mid S,\theta_t)$。对任意只依赖状态的标量 $b(S)$，策略梯度的期望项满足

$$
\mathbb E[g(S,A)q_\pi(S,A)]
=\mathbb E[g(S,A)(q_\pi(S,A)-b(S))].
$$

- 为什么减去 baseline 仍成立？
- 这样做对梯度估计有什么用？

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Why Is It Valid?</div>
<div class="td-slide-body">

证明从被减去的 baseline 项出发。用 $\pi\nabla_\theta\ln\pi=\nabla_\theta\pi$，并把 $b(s)$ 提出动作求和。

$$
\begin{aligned}
\mathbb E[g(S,A)b(S)]
&=\sum_s\eta(s)\sum_a\pi(a\mid s,\theta_t)g(s,a)b(s)\\
&=\sum_s\eta(s)\sum_a\nabla_\theta\pi(a\mid s,\theta_t)b(s)\\
&=\sum_s\eta(s)b(s)\sum_a\nabla_\theta\pi(a\mid s,\theta_t)\\
&=\sum_s\eta(s)b(s)\nabla_\theta\sum_a\pi(a\mid s,\theta_t)\\
&=\sum_s\eta(s)b(s)\nabla_\theta 1=0.
\end{aligned}
$$

这里求导只作用在动作概率上。若状态权重的归一化引入了比例因子，它同时乘在等式两边。

</div>
</div>

### 3.2 Choosing a Baseline {#choosing-a-baseline}

<div class="td-slide">
<div class="td-slide-title">Why Is the Baseline Useful?</div>
<div class="td-slide-body">

令 $X=g(S,A)(q_\pi(S,A)-b(S))$，$\bar x=\mathbb E[X]$。上一节的等式说明 $\bar x$ 对 $b$ 不变，但单个样本的梯度估计会随 $b$ 改变。用协方差矩阵的迹衡量各参数梯度分量的总方差，有

$$
\begin{aligned}
\operatorname{tr}(\operatorname{Cov}(X))
&=\mathbb E[X^\top X]-\bar x^\top\bar x,\\
\mathbb E[X^\top X]
&=\mathbb E\!\left[g(S,A)^\top g(S,A)(q_\pi(S,A)-b(S))^2\right]\\
&=\mathbb E\!\left[\|g(S,A)\|^2(q_\pi(S,A)-b(S))^2\right].
\end{aligned}
$$

例如，当动作价值的量级远小于 $10^6$，且策略梯度非零时，取 $b(s)=10^6$ 会把二阶矩放大。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Our Goal · Minimize the Variance</div>
<div class="td-slide-body">

选择 $b$ 使总方差最小。这样，用单个样本估计 $\mathbb E[X]$ 时，梯度估计的整体波动更小。

前面介绍的基础 **REINFORCE** 和 **QAC** 都相当于取 $b(s)=0$。零 baseline 对应的方差取决于任务和策略，是否最优需要和其他选择比较。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Optimal Baseline · 用梯度范数平方加权</div>
<div class="td-slide-body">

由于 $\bar x$ 固定，可以直接最小化二阶矩。固定状态 $s$，令 $c(s,a)=\|g(s,a)\|^2$，记 $\mathbb E_{A\mid s}$ 为按 $\pi(\cdot\mid s)$ 对动作取期望。对 $b$ 求一阶导数

$$
\frac{\partial}{\partial b}\,
\mathbb E_{A\mid s}\!\left[c(s,A)(q_\pi(s,A)-b)^2\right]
=2\,\mathbb E_{A\mid s}[c(s,A)(b-q_\pi(s,A))].
$$

在有正状态权重且 $\mathbb E_{A\mid s}[c(s,A)]>0$ 的状态，令上式等于零，得到最小化总方差的 baseline。若该分母为零，该状态的样本梯度为零，任选 baseline 都给出相同的方差。

$$
b^*(s)
=\frac{\mathbb E_{A\mid s}\!\left[c(s,A)q_\pi(s,A)\right]}
{\mathbb E_{A\mid s}[c(s,A)]}.
$$

最优式要计算每个动作的梯度范数。课件随后省去这个权重，直接按策略对动作价值取平均。[Greensmith 等 · Variance Reduction in Reinforcement Learning](https://www.jmlr.org/papers/volume5/greensmith04a/greensmith04a.pdf)

$$
b(s)=\mathbb E_{A\mid s}[q_\pi(s,A)]=v_\pi(s).
$$

这就得到状态价值 baseline。加权均值与普通均值相等时，它也能达到上述最小方差。

</div>
</div>

### 3.3 Advantage-weighted Policy Update {#advantage-policy-update}

<div class="td-slide">
<div class="td-slide-title">Advantage Function · 动作相对当前策略的价值</div>
<div class="td-slide-body">

取 $b(s)=v_\pi(s)$，定义 **advantage function**。课件记为 $\delta_\pi(s,a)$，其值表示选择 $a$ 后继续按 $\pi$ 行动，相比从一开始就按 $\pi$ 抽取动作，期望回报高出多少。优势为正表示高于该状态下的策略平均水平，为负表示低于平均水平。

$$
\delta_\pi(s,a)=q_\pi(s,a)-v_\pi(s).
$$

在期望形式和随机形式中分别代入真实优势及其估计。沿用课件记法，把状态权重带来的固定比例因子并入步长。

$$
\begin{aligned}
\theta_{t+1}
&=\theta_t+\alpha\,\mathbb E[g(S,A)(q_\pi(S,A)-v_\pi(S))]\\
&=\theta_t+\alpha\,\mathbb E[g(S,A)\delta_\pi(S,A)].
\end{aligned}
$$

$$
\begin{aligned}
\theta_{t+1}
&=\theta_t+\alpha\,g(s_t,a_t)[q_t(s_t,a_t)-v_t(s_t)]\\
&=\theta_t+\alpha\,g(s_t,a_t)\delta_t(s_t,a_t).
\end{aligned}
$$

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Effective Step Size · 用相对价值调节更新</div>
<div class="td-slide-body">

用 log-derivative 恒等式把后一条更新写成沿动作概率梯度移动。

$$
\begin{aligned}
\theta_{t+1}
&=\theta_t+\alpha
  \frac{\nabla_\theta\pi(a_t\mid s_t,\theta_t)}
       {\pi(a_t\mid s_t,\theta_t)}\,\delta_t(s_t,a_t)\\
&=\theta_t+
  \underbrace{\alpha\frac{\delta_t(s_t,a_t)}{\pi(a_t\mid s_t,\theta_t)}}_{\text{effective step size}}
  \nabla_\theta\pi(a_t\mid s_t,\theta_t).
\end{aligned}
$$

优势估计的符号决定更新方向，正优势在足够小的步长下提高所采动作的概率，负优势则降低它。随机策略提供探索，高于平均水平的动作获得强化。分母反映该动作被采到的概率，实际更新量还取决于概率梯度。

</div>
</div>

### 3.4 One-step TD Actor–Critic {#a2c-algorithm}

<div class="td-slide">
<div class="td-slide-title">Estimating the Advantage with TD Error</div>
<div class="td-slide-body">

由动作价值的一步 Bellman 方程，真实状态价值下的一步 TD error 在给定状态和动作时，条件期望恰好等于真实优势。

$$
\begin{aligned}
q_\pi(s,a)
&=\mathbb E_\pi[R_{t+1}+\gamma v_\pi(S_{t+1})\mid S_t=s,A_t=a],\\
\delta_\pi(s,a)
&=\mathbb E_\pi[R_{t+1}+\gamma v_\pi(S_{t+1})-v_\pi(s)
\mid S_t=s,A_t=a].
\end{aligned}
$$

用 Critic 当前的估计 $v(s,w_t)$ 代入，得到单步样本 $\delta_t=r_{t+1}+\gamma v(s_{t+1},w_t)-v(s_t,w_t)$。估计的状态价值有误差时，$\delta_t$ 的条件期望也可能偏离真实优势。这个办法让 Critic 只需学习一个状态价值函数，便可从转移样本计算优势信号。

</div>
</div>

<figure>
  <img src="./resources/actor-critic/a2c-pseudocode.webp" alt="课件原版 A2C 或 TD actor-critic 伪代码。按当前策略采样动作并观察转移，计算一步 TD error，再用同一个 TD error 更新 Critic 和 Actor。算法为 on-policy。" width="1668" height="1046" loading="lazy">
</figure>

<div class="td-slide">
<div class="td-slide-title">TD Error · Critic Update · Actor Update</div>
<div class="td-slide-body">

每个回合的第 $t$ 步按 $\pi(\cdot\mid s_t,\theta_t)$ 抽取 $a_t$，观察 $r_{t+1},s_{t+1}$。先用更新前的 $w_t$ 算出 $\delta_t$，再把同一个数值用于两次更新。

$$
\begin{aligned}
\delta_t&=r_{t+1}+\gamma v(s_{t+1},w_t)-v(s_t,w_t),\\
w_{t+1}&=w_t+\alpha_w\delta_t\,\nabla_w v(s_t,w_t),\\
\theta_{t+1}&=\theta_t+\alpha_\theta\delta_t\,\nabla_\theta\ln\pi(a_t\mid s_t,\theta_t).
\end{aligned}
$$

这里 $\alpha_w$ 和 $\alpha_\theta$ 分别是 Critic 和 Actor 的学习率。Critic 用 $\delta_t$ 修正状态价值，Actor 把它作为已采样动作的优势估计。终止转移取下一状态价值为零。这个版本用正在优化的策略采集数据，因此是 **on-policy**。直接按随机策略采样即可探索，可以省去额外的 $\varepsilon$-greedy 动作选择。

</div>
</div>

### 3.5 多步回报与 GAE {#gae}

<div class="td-slide">
<div class="td-slide-title">从一步 TD 到多步优势估计</div>
<div class="td-slide-body">

一步 A2C 很快就能更新，但第一步之后的回报全由 Critic 估计。如果奖励要经过好几步才出现，早期不准确的 Critic 会让优势信号失真。走到另一端，等完整回合结束再用真实回报，又会把长轨迹里的随机波动都带进估计。多步回报在两者之间选择一个截断长度。

记 $V_t=V_w(s_t)$。先沿轨迹取 $n$ 步真实奖励，再用第 $n$ 步状态的价值补上剩余回报。

$$
\hat A_t^{(n)}=\sum_{l=0}^{n-1}\gamma^l r_{t+l+1}
+\gamma^n V_{t+n}-V_t.
$$

将 $\delta_{t+l}=r_{t+l+1}+\gamma V_{t+l+1}-V_{t+l}$ 乘以 $\gamma^l$ 并求和，中间每个价值项出现两次、正负相消，因此 $\hat A_t^{(n)}=\sum_{l=0}^{n-1}\gamma^l\delta_{t+l}$。当 $n=1$ 时，这就是一步 A2C 用的 $\delta_t$。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">GAE · 把不同步数的优势估计混合起来</div>
<div class="td-slide-body">

现在有一步、两步、三步等多种估计，该选哪一个？**GAE（Generalized Advantage Estimation，广义优势估计）** 用 $\lambda\in[0,1]$ 给它们分配权重。设当前位置距离采样段末尾还有 $N=T-t$ 步。前 $N-1$ 项用几何权重，剩下的权重都给最长的那项，使权重总和为 $1$。

$$
\hat A_t^{\mathrm{GAE}}
=(1-\lambda)\sum_{n=1}^{N-1}\lambda^{n-1}\hat A_t^{(n)}
+\lambda^{N-1}\hat A_t^{(N)}.
$$

例如，$\delta_{t+1}$ 从两步估计起才出现，这些估计的权重之和正好是 $\lambda$。再乘上原本的折扣 $\gamma$，它的系数就是 $\gamma\lambda$。同理，$\delta_{t+l}$ 的系数是 $(\gamma\lambda)^l$。把这一串 TD 误差拆成当前项和后续项，就能从后向前算。

$$
\hat A_t=\delta_t+\gamma\lambda\hat A_{t+1},\qquad \hat A_T=0.
$$

若 $\gamma=0.9$，连续两个 TD 误差是 $0.2$ 和 $1$，则 $\lambda=0$ 时当前优势是 $0.2$，$\lambda=0.8$ 时是 $0.92$。后一步的反馈能传到当前，但也可能带来更多噪声。真正终止时下一状态价值取零；采样段结束或时间上限截断时，若任务本身仍会继续，则在最后一个 TD 目标中保留下一状态的价值。$\lambda=1$ 时得到的是直到采样边界的多步回报减去基线，若边界还需 bootstrap，仍含价值估计。 [GAE 原论文](https://arxiv.org/abs/1506.02438)

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">从 GAE 接到 TRPO 和 PPO</div>
<div class="td-slide-body">

收完一批轨迹后，先用该批次的 Critic 预测计算 $\delta_t$，再按每条轨迹倒推 $\hat A_t$。如果同一个缓冲区拼接了多个回合，倒推时要在每个回合边界停止，避免把下一回合的奖励传给上一回合；时间上限截断时，如任务仍会继续，最后一个 TD error 仍可用截断前的最后观测做 bootstrap。

在后面的 [PPO 训练流程](#ppo) 中，先用 GAE 得到这一批数据的优势，再将它固定下来，供多轮 Actor 更新使用。**GAE 决定每个样本提供多强的改进信号；TRPO 和 PPO 决定拿到这个信号以后，策略怎么改。**

</div>
</div>

### 3.6 同步 A2C 与异步 A3C {#a2c-and-a3c}

<div class="td-slide">
<div class="td-slide-title">从 A2C 到 A3C · 多个环境怎样一起训练？</div>
<div class="td-slide-body">

A2C 的基本分工仍然适用：Actor 用优势调整动作概率，Critic 学习状态价值。设两个 worker 各自与一个环境交互，都准备采 5 步，worker A 比 B 先结束。这时有两种更新安排。

- **同步 A2C**。A 和 B 使用同一版参数采样。A 先交出 5 步，等 B 的 5 步也收齐后，统一用 10 步数据更新一次，再开始下一轮。
- **异步 A3C**。A 采完后就计算梯度并更新共享参数，随后同步新参数、继续采样。B 此时可能还在旧参数上采样。等 B 提交梯度时，它的梯度会应用到已经被 A 改过的共享参数上。

A3C（Asynchronous Advantage Actor–Critic）先提出，常见的同步 A2C 是它的同步变体。本课先讲同步流程，方便看清异步版本究竟改了哪一步。 [A3C 原论文](https://proceedings.mlr.press/v48/mniha16.html)

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">A3C 的一次更新 · 局部采样，共享参数</div>
<div class="td-slide-body">

1. 每个 worker 从全局复制一份 Actor 和 Critic 参数，用本地策略与自己的环境交互，最多收集 $t_{\max}$ 步，遇到终止就提前结束。
2. 从轨迹末端倒推多步回报。若在 $t+n$ 截止，起始值取 $G_{t+n}=V_{\mathrm{local}}(s_{t+n})$；若任务真正终止，起始值取零。再逐步计算 $G_k=r_{k+1}+\gamma G_{k+1}$。
3. Critic 用 $G_k$ 作回归目标，Actor 用 $G_k-V_{\mathrm{local}}(s_k)$ 给 log-policy 梯度加权。原算法还在 Actor 目标中加入熵奖励，鼓励探索。
4. 将本地算出的梯度应用到全局参数，再同步本地副本，继续下一段交互。

例如 $\gamma=0.9$，一段轨迹的两步奖励是 $1$ 和 $2$，截断状态的估计价值是 $3$。倒推得第二步回报为 $2+0.9\times3=4.7$，第一步为 $1+0.9\times4.7=5.23$。若第一步所在状态的估计价值是 $4$，Actor 使用的优势就是 $1.23$。这与 3.5 的多步估计是同一个思路，A3C 的原始更新直接从轨迹末端倒推回报。 [A3C 原论文](https://proceedings.mlr.press/v48/mniha16.html)

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">异步解决了等待，也带来了梯度滞后</div>
<div class="td-slide-body">

当不同环境的运行速度差距很大时，异步 worker 可以少等待。独立环境中的轨迹也让连续提交的梯度来自不同轨迹。代价是提交顺序随运行速度变化，慢 worker 算出的梯度可能对应更早的策略；更新到来时，当前参数离它的计算点越远，梯度对当前策略的参考价值就可能越低。同步采样给同一批数据一个清晰的策略版本，也更容易组织批量计算。

读到下一节时，可以把这两个问题分开。A3C 问**一段经验采完后，何时提交更新**；TRPO 和 PPO 接着问**接到这段经验以后，策略一次能改多远**。

</div>
</div>

<span id="a2c-to-ppo"></span>

## 4. Trust Region Policy Optimization（TRPO） {#trpo}

到 A2C 和 GAE 为止，我们已经能估计哪些动作值得强化。TRPO 沿用优势作为改进信号，把问题推进到**一次可以改多远**：它给策略更新加上 KL 约束，避免新策略一步走得太远。

### 4.1 策略为什么不能一次改太多？

<div class="td-slide">
<div class="td-slide-title">动机 · 优势估出来以后</div>
<div class="td-slide-body">

一批轨迹由旧策略 $\pi_{\mathrm{old}}$ 生成。用这批数据做多次梯度更新时，新策略可能已经把概率移到样本很少覆盖的动作上，旧数据对新策略就没那么有代表性了。TRPO 先用动作概率比把新旧策略放进同一个局部目标，再用平均 KL 散度约束更新幅度。

</div>
</div>

### 4.2 用平均 KL 定义信赖域

<div class="td-slide">
<div class="td-slide-title">Surrogate Objective 与 KL Constraint</div>
<div class="td-slide-body">

$$
r_t(\theta)=\frac{\pi_\theta(a_t\mid s_t)}{\pi_{\mathrm{old}}(a_t\mid s_t)},
\qquad
\max_\theta\ \mathbb E_{\mathrm{old}}[r_t(\theta)\hat A_t]
\quad\text{s.t.}\quad
\mathbb E_{\mathrm{old}}[D_{\mathrm{KL}}(\pi_{\mathrm{old}}\|\pi_\theta)]\le d.
$$

这里 $d$ 是允许的平均变化量，KL 比较的是同一状态下的整个动作分布。这个局部目标沿用旧策略采到的状态，因此动作概率比只校正给定状态下的动作选择。

</div>
</div>

### 4.3 从约束到更新方向

<div class="td-slide">
<div class="td-slide-title">局部近似 · 梯度与曲率</div>
<div class="td-slide-body">

令 $\Delta=\theta-\theta_{\mathrm{old}}$，用 $g$ 表示代理目标在旧参数处的梯度，用 $H$ 表示平均 KL 在旧参数处的 Hessian。两条 Taylor 近似把问题化为

$$
\max_\Delta g^\top\Delta
\quad \text{s.t.}\quad \tfrac12\Delta^\top H\Delta\le d.
$$

平均 KL 在旧策略处取零，且一阶项为零，因此约束从二阶项开始。若 $H$ 正定且 $g\ne0$，令拉格朗日函数对 $\Delta$ 的导数为零，得 $g=\nu H\Delta$。所以方向是 $H^{-1}g$。把这个方向代回约束并令边界取等，得到

$$
\Delta^*=\sqrt{\frac{2d}{g^\top H^{-1}g}}\,H^{-1}g.
$$

例如 $g=(1,1)^\top$，$H=\operatorname{diag}(1,4)$，方向是 $(1,\tfrac14)^\top$。第二个参数方向会更快改变动作分布，因此只走较短一步。

</div>
</div>

### 4.4 训练流程与参数

<div class="td-slide">
<div class="td-slide-title">Algorithm · 共轭梯度与回溯</div>
<div class="td-slide-body">

1. 用旧策略收集轨迹并估计优势，固定这批状态、动作和优势。
2. 计算代理目标梯度和 KL 的 Hessian–vector product。实作中可对曲率加阻尼，用共轭梯度近似解线性系统，避免显式存储 $H$。
3. 按 KL 预算缩放方向，再回溯线搜索。用样本重新计算实际的代理目标与平均 KL，仅接受目标改善且满足约束的步长。若找不到，保留旧策略。
4. 单独拟合 Critic，再用更新后的策略采集新一轮轨迹。

$d$ 控制允许改变多少，阻尼影响曲率近似的数值稳定性。实用算法使用样本平均 KL，因此通过检查也只说明这批状态上的平均变化符合预算。曲率计算和线搜索带来额外成本。 [TRPO 原论文](https://arxiv.org/abs/1502.05477)

</div>
</div>

## 5. Proximal Policy Optimization（PPO） {#ppo}

PPO 延续 TRPO 的问题设定，也用旧策略采样、用优势和新旧动作概率比衡量改进。PPO-Clip 改的是**约束更新的方式**：把平均 KL 约束下的求解换成裁剪代理目标，就可以用普通的小批量梯度更新。裁剪限制的是样本在目标中继续获益的空间。

### 5.1 从 KL 约束到裁剪目标

<div class="td-slide">
<div class="td-slide-title">Clipped Objective · 对正负优势分别判断</div>
<div class="td-slide-body">

PPO-Clip 保留旧策略概率比，但把硬约束换成一个可以用小批量梯度法优化的目标。

$$
L^{\mathrm{clip}}(\theta)=
\mathbb E_{\mathrm{old}}\!\left[
\min\!\big(r_t(\theta)\hat A_t,
\operatorname{clip}(r_t(\theta),1-\epsilon,1+\epsilon)\hat A_t\big)
\right].
$$

例如 $\epsilon=0.2$。如果 $\hat A_t=2$、概率比升到 $1.4$，原始项为 $2.8$，裁剪项为 $2.4$，目标只取 $2.4$。继续增加这个好动作的概率没有额外收益。若 $\hat A_t=-2$、概率比降到 $0.6$，两项分别为 $-1.2$ 和 $-1.6$，继续压低坏动作的概率同样没有额外收益。裁剪作用在**优化目标的贡献**上，参数共享或其他样本依然可能推动该动作的概率跨出区间。

</div>
</div>

### 5.2 从采样到参数更新

<div class="td-slide">
<div class="td-slide-title">Algorithm · Rollout、优势、Mini-batch</div>
<div class="td-slide-body">

1. 用当前策略采集一批短轨迹，保存采样时的 log-probability。
2. 冻结这一批的旧策略概率与优势，用 GAE 或多步回报得到 $\hat A_t$，并准备 Critic 的价值目标，例如 $\hat A_t+V_{\mathrm{old}}(s_t)$。
3. 在同一批数据上做有限轮小批量更新。Actor 最大化裁剪目标，Critic 最小化价值回归损失。常可监控实际 KL 和被裁剪样本比例，判断本轮是否走得太远。
4. 用更新后的策略重新采样。短期复用当前 rollout 与长期从历史 replay buffer 抽样属于不同的数据用法。

$\epsilon$ 控制裁剪边界，学习率和每批优化轮数也影响策略实际变化量。$\lambda$ 则影响优势估计本身。遇到训练不稳时，可先判断是优势噪声太大，还是同一批数据更新得太久。 [PPO 原论文](https://arxiv.org/abs/1707.06347)

</div>
</div>

### 5.3 实现细节与诊断

<div class="td-slide">
<div class="td-slide-title">固定旧策略 · 观察实际更新幅度</div>
<div class="td-slide-body">

对每个样本固定采样时记录的 $\log\pi_{\mathrm{old}}(a_t|s_t)$，用两次 log-probability 的差计算比率：

$$
r_t=\exp\!\big(\log\pi_\theta(a_t|s_t)-\log\pi_{\mathrm{old}}(a_t|s_t)\big).
$$

同一批做第一步之前 $r_t=1$。若每个 mini-batch 都把分母换成刚更新过的策略，参照点就会不断移动，裁剪也无法反映相对采样策略已走了多远。固定同一批的 $\hat A_t$ 和价值目标，让 Actor 与 Critic 的训练信号可以分别核对。

调试时可同时看回报、平均 KL、裁剪比例和价值误差。若裁剪比例已高且回报下降，检查学习率和更新轮数；若价值误差高、优势随随机种子剧烈波动，先检查奖励尺度、bootstrap 边界和优势估计。

</div>
</div>

## 6. Off-policy Actor–Critic {#off-policy-actor-critic}

这里回到另一个问题：**经验可以由谁采集？** 前面 PPO 在一批当前 rollout 上做有限轮更新。下面的 off-policy Actor–Critic 则允许经验来自单独的行为策略，并讨论动作概率比能校正哪一部分分布。

### 6.1 Introduction {#off-policy-introduction}

<div class="td-slide">
<div class="td-slide-title">Introduction</div>
<div class="td-slide-body">

- **前面的策略梯度更新是 on-policy。**
  - **为什么？** 沿用课件的简写，$\nabla_\theta J(\theta)=\mathbb E_{S\sim\eta,\,A\sim\pi(\cdot\mid S)}[\ast]$。直接用样本估计这个期望时，动作来自正在优化的策略 $\pi$。

- **能否改成 off-policy？**
  - 可以，用 **importance sampling（重要性采样）**。
  - 重要性采样也可用于其他期望估计问题，例如用一个分布的样本来估计另一个分布下的期望。

</div>
</div>

### 6.2 Importance Sampling {#importance-sampling}

<div class="td-slide">
<div class="td-slide-title">Importance Sampling · 用另一个分布的样本估计期望</div>
<div class="td-slide-body">

要估计的是目标分布 $p_0$ 下的期望 $\mathbb E_{X\sim p_0}[X]$，手中的样本却来自 $p_1$。假设 $p_1$ 覆盖 $p_0$，即 $p_0(x)>0$ 时有 $p_1(x)>0$。对离散情形，把原来的求和写成 $p_1$ 加权的形式。

$$
\begin{aligned}
\mathbb E_{X\sim p_0}[X]
&=\sum_x p_0(x)x\\
&=\sum_{x:\,p_1(x)>0}p_1(x)\underbrace{\frac{p_0(x)}{p_1(x)}x}_{f(x)}\\
&=\mathbb E_{X\sim p_1}[f(X)].
\end{aligned}
$$

**怎样估计 $\mathbb E_{X\sim p_1}[f(X)]$？** 从 $p_1$ 独立抽取 $X_1,\ldots,X_n$，对变换后的值取样本均值。

$$
\bar f=\frac1n\sum_{i=1}^n f(X_i),
\qquad X_i\overset{\mathrm{i.i.d.}}{\sim}p_1.
$$

样本均值的期望等于目标期望。若 $f(X)$ 在 $p_1$ 下的方差有限，独立采样使方差缩小为单个样本的 $1/n$。

$$
\begin{aligned}
\mathbb E[\bar f]&=\mathbb E_{X\sim p_1}[f(X)],\\
\operatorname{Var}(\bar f)&=\frac1n\operatorname{Var}_{X\sim p_1}(f(X)).
\end{aligned}
$$

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Importance Weight · 样本权重怎么解释？</div>
<div class="td-slide-body">

把实际抽到的样本 $x_1,\ldots,x_n$ 代入，得到课件中的估计式。

$$
\mathbb E_{X\sim p_0}[X]
\approx \bar f
=\frac1n\sum_{i=1}^n f(x_i)
=\frac1n\sum_{i=1}^n\frac{p_0(x_i)}{p_1(x_i)}x_i.
$$

$\frac{p_0(x_i)}{p_1(x_i)}$ 称为 **importance weight（重要性权重）**。

- 若 $p_0(x_i)=p_1(x_i)$，该样本的权重为 $1$。若所有样本的权重都为 $1$，$\bar f$ 就是普通样本均值 $\bar x$。
- 若 $p_0(x_i)>p_1(x_i)$，这个值在目标分布下更常出现。权重大于 $1$，补偿它在实际采样中较少出现的频率。
- 若 $p_0(x_i)<p_1(x_i)$，权重小于 $1$，该样本对估计的贡献相应减小。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">You May Ask · 既然能算出概率，为什么还要采样？</div>
<div class="td-slide-body">

**问题。** 估计式已经需要计算 $p_0(x_i)$。既然给定 $x$ 就能算出 $p_0(x)$，为什么还要估计期望？

**回答。** 逐点计算概率或密度，与对整个分布求和或积分，计算量可以相差很大。重要性采样只需要在抽到的样本处计算概率比。

- 对连续变量，直接求期望涉及积分。
- $p_0$ 的表达式可能很复杂。有时可以用神经网络计算给定输入的概率或密度，整个分布的期望仍难以直接计算。

</div>
</div>

### 6.3 The Theorem of Off-policy Policy Gradient {#off-policy-policy-gradient-theorem}

<div class="td-slide">
<div class="td-slide-title">Behavior Policy · Target Policy · Objective</div>
<div class="td-slide-body">

和 on-policy 情形一样，先确定策略优化的目标，再求它的梯度。

- **行为策略 $\beta$**（behavior policy）负责与环境交互，生成经验样本。
- **目标策略 $\pi_\theta$**（target policy）用这些样本来更新。在奖励设定下，目标是最大化

$$
J(\theta)
=\sum_{s\in\mathcal S}d_\beta(s)v_{\pi_\theta}(s)
=\mathbb E_{S\sim d_\beta}[v_{\pi_\theta}(S)].
$$

$d_\beta$ 是行为策略的平稳状态分布。可以把这个指标理解为从 $d_\beta$ 选择起点，再按目标策略行动时的期望折扣回报。求 $\theta$ 的梯度时，行为策略 $\beta$ 固定。

</div>
</div>

<div class="td-theorem">
<div class="td-theorem-title">Theorem · Off-policy Policy Gradient Theorem</div>
<div class="td-theorem-body">

在折扣情形 $\gamma\in(0,1)$ 下，令 $\rho(s)$ 为从 $S_0\sim d_\beta$ 出发、随后按 $\pi_\theta$ 行动的折扣状态访问权重。把它归一化为 $\tilde\rho$ 后，梯度可写为

$$
\nabla_\theta J(\theta)
=\frac{1}{1-\gamma}
\mathbb E_{S\sim\tilde\rho,\,A\sim\beta(\cdot\mid S)}
\!\left[
\frac{\pi(A\mid S,\theta)}{\beta(A\mid S)}
\,\nabla_\theta\ln\pi(A\mid S,\theta)\,q_\pi(S,A)
\right].
$$

$$
\rho(s)=\sum_{k=0}^{\infty}\gamma^k
  \Pr_{S_0\sim d_\beta,\,\pi_\theta}(S_k=s),
\qquad
\tilde\rho(s)=(1-\gamma)\rho(s).
$$

动作 $A$ 从 $\beta(\cdot\mid S)$ 抽取，概率比 $\pi(A\mid S,\theta)/\beta(A\mid S)$ 把动作的期望还原到目标策略下。这要求 $\beta$ 覆盖 $\pi$ 的动作，即 $\pi(a\mid s,\theta)>0$ 时 $\beta(a\mid s)>0$。状态仍按上式的折扣访问权重计入。

课件的简写把 $\rho$ 放在期望下标。教材定义的 $\rho$ 是总和为 $1/(1-\gamma)$ 的权重，所以写成概率分布 $\tilde\rho$ 下的期望时，式外要乘回这一系数。证明见教材 §10.3.2 的 Box 10.2。[《强化学习的数学原理》教材](https://raw.githubusercontent.com/MathFoundationRL/Book-Mathematical-Foundation-of-Reinforcement-Learning/refs/heads/main/Book-all-in-one.pdf)

</div>
</div>

### 6.4 The Algorithm of Off-policy Actor–Critic {#off-policy-actor-critic-algorithm}

<div class="td-slide">
<div class="td-slide-title">Baseline Invariance · 选取状态价值作为基准</div>
<div class="td-slide-body">

Off-policy 策略梯度也可以减去只依赖状态的 baseline $b(s)$。以下期望沿用上一节的 $S\sim\tilde\rho$ 和 $A\sim\beta(\cdot\mid S)$。

$$
\nabla_\theta J(\theta)=
\frac{1}{1-\gamma}\mathbb E\!\left[
\frac{\pi(A\mid S,\theta)}{\beta(A\mid S)}
\nabla_\theta\ln\pi(A\mid S,\theta)
\big(q_\pi(S,A)-b(S)\big)
\right].
$$

给定 $S=s$，对动作取期望时，重要性权重把 $\beta$ 下的动作求和换回 $\pi$ 下的动作求和。于是 baseline 项化为 $b(s)\nabla_\theta\sum_a\pi(a\mid s,\theta)=0$。

为减小估计方差，课件取 $b(S)=v_\pi(S)$。括号里的差值就成为目标策略的 advantage。

$$
\nabla_\theta J(\theta)=
\frac{1}{1-\gamma}\mathbb E\!\left[
\frac{\pi(A\mid S,\theta)}{\beta(A\mid S)}
\nabla_\theta\ln\pi(A\mid S,\theta)
\big(q_\pi(S,A)-v_\pi(S)\big)
\right].
$$

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Stochastic Gradient Ascent · 从 Advantage 到 TD Error</div>
<div class="td-slide-body">

写成单样本更新时，将固定系数 $1/(1-\gamma)$ 并入 Actor 的步长 $\alpha_\theta$。令 $q_t$ 和 $v_t$ 分别表示对目标策略的动作价值和状态价值的估计。

$$
\theta_{t+1}=\theta_t+\alpha_\theta
\frac{\pi(a_t\mid s_t,\theta_t)}{\beta(a_t\mid s_t)}
\nabla_\theta\ln\pi(a_t\mid s_t,\theta_t)
\big(q_t(s_t,a_t)-v_t(s_t)\big).
$$

与 on-policy A2C 一样，用一步 TD error 估计 advantage。

$$
q_t(s_t,a_t)-v_t(s_t)
\approx
\underbrace{r_{t+1}+\gamma v_t(s_{t+1})-v_t(s_t)}_{\delta_t}.
$$

把 $\delta_t$ 代入，再用 $\pi\nabla_\theta\ln\pi=\nabla_\theta\pi$，得到课件的两种等价写法。

$$
\begin{aligned}
\theta_{t+1}
&=\theta_t+\alpha_\theta
\frac{\pi(a_t\mid s_t,\theta_t)}{\beta(a_t\mid s_t)}
\,\delta_t\,\nabla_\theta\ln\pi(a_t\mid s_t,\theta_t)\\
&=\theta_t+\alpha_\theta
\frac{\delta_t}{\beta(a_t\mid s_t)}
\,\nabla_\theta\pi(a_t\mid s_t,\theta_t).
\end{aligned}
$$

</div>
</div>

<figure>
  <img src="./resources/actor-critic/off-policy-actor-critic-pseudocode.webp" alt="课件原版 Off-policy Actor–Critic 伪代码。初始化行为策略、目标策略和价值函数。每步按行为策略采样，用更新前的价值参数计算 TD error，再用同一个重要性权重和 TD error 更新 Critic 和 Actor。" width="1496" height="1038" loading="lazy">
</figure>

伪代码先按 $\beta$ 选动作，再用 $v(\cdot,w_t)$ 计算 TD error。**Critic 和 Actor 都乘同一个动作概率比** $\pi(a_t\mid s_t,\theta_t)/\beta(a_t\mid s_t)$。Critic 借此把给定状态下的 TD 更新校正到目标策略，Actor 用校正后的优势信号更新 $\theta$。终止转移取下一状态价值为零。[教材 §10.3.3 · Algorithm 10.3](https://raw.githubusercontent.com/MathFoundationRL/Book-Mathematical-Foundation-of-Reinforcement-Learning/refs/heads/main/Book-all-in-one.pdf)

**与定理的关系。** 定理中的状态分布是 $\tilde\rho$。若直接用行为策略轨迹逐步更新，长期状态分布是 $d_\beta$。图中概率比只校正动作分布。因此当 $d_\beta$ 与 $\tilde\rho$ 不同时，这个简单版本用的是近似梯度。

## 7. Deterministic Actor–Critic (DPG) {#deterministic-actor-critic}

上一节的 Actor 用随机策略的对数概率梯度更新。若连续动作策略直接输出一个动作，DPG 就从 Critic 的动作价值对该动作求导，再通过链式法则更新 Actor。Critic 仍负责评价目标策略。

### 7.1 Introduction {#dpg-introduction}

<div class="td-slide">
<div class="td-slide-title">Introduction</div>
<div class="td-slide-body">

到目前为止，前面讨论的策略梯度方法都用了 **stochastic policy（随机策略）**。以离散动作的 softmax 策略为例，每个可用动作都满足 $\pi(a\mid s,\theta)>0$，智能体按这些概率抽取动作。

**策略梯度方法能不能用 deterministic policy（确定性策略）？**

- 可以。确定性策略给定状态就直接输出一个动作，记为 $a=\mu(s,\theta)$。
- 这样可以直接输出连续动作，例如一个实数或一个实数向量。

</div>
</div>

### 7.2 The Theorem of Deterministic Policy Gradient {#deterministic-policy-gradient-theorem}

<div class="td-slide">
<div class="td-slide-title">The Ways to Represent a Policy</div>
<div class="td-slide-body">

- 对离散动作，$\pi(a\mid s,\theta)\in[0,1]$ 表示动作概率。它也能表示确定性策略，此时每个状态下有一个动作的概率为 $1$。
- 课件用 $\mu$ 专门表示确定性策略。它把状态 $s$ 映射到一个动作 $a$，即 $\mu:\mathcal S\to\mathcal A$。

$$
a=\mu(s,\theta)\doteq\mu(s).
$$

- 可以用神经网络表示 $\mu$。网络以 $s$ 为输入，以 $\theta$ 为参数，直接输出 $a$。固定参数时，简写为 $\mu(s)$。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Why Do We Need a New Policy Gradient Theorem?</div>
<div class="td-slide-body">

前面的随机策略梯度用 $\nabla_\theta\ln\pi(a\mid s,\theta)$。对于连续动作下的确定性策略，给定状态后的全部概率集中在 $a=\mu(s,\theta)$，无法直接沿用这个对数密度梯度。接下来求的是参数变化如何通过动作输出 $\mu(s,\theta)$ 影响回报。

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Objective · Average State Value</div>
<div class="td-slide-body">

在折扣情形下，课件以初始状态分布 $d_0$ 对状态价值取平均。

$$
J(\theta)
=\mathbb E_{S_0\sim d_0}[v_\mu(S_0)]
=\sum_{s\in\mathcal S}d_0(s)v_\mu(s).
$$

$d_0$ 满足 $\sum_s d_0(s)=1$，选取时令它独立于 $\mu$，因此求导时只需对状态价值求导。课件列出两种常见选择。

1. **固定起点 $s_0$**。取 $d_0(s_0)=1$，其他状态取 $0$，此时 $J(\theta)=v_\mu(s_0)$。
2. **行为策略的平稳分布**。给定用于采集数据的行为策略 $\beta$，可令 $d_0=d_\beta$。从这个分布起步后，$v_\mu$ 仍按目标策略 $\mu$ 评价未来回报。

</div>
</div>

<div class="td-theorem">
<div class="td-theorem-title">Theorem · Deterministic Policy Gradient in the Discounted Case</div>
<div class="td-theorem-body">

设 $\gamma\in(0,1)$，策略对参数可微，动作价值对动作可微，且满足定理的正则条件。令 $\rho_\mu(s)$ 为从 $S_0\sim d_0$ 出发、按 $\mu$ 行动的折扣访问权重，$\tilde\rho_\mu$ 为归一化后的状态分布。

$$
\rho_\mu(s)=\sum_{k=0}^{\infty}\gamma^k\Pr_{d_0,\mu}(S_k=s),
\qquad
\tilde\rho_\mu(s)=(1-\gamma)\rho_\mu(s).
$$

$$
\begin{aligned}
\nabla_\theta J(\theta)
&=\sum_s \rho_\mu(s)\,\nabla_\theta\mu(s,\theta)\,
  \left.\nabla_a q_\mu(s,a)\right|_{a=\mu(s,\theta)}\\
&=\frac{1}{1-\gamma}\,
  \mathbb E_{S\sim\tilde\rho_\mu}
  \!\left[\nabla_\theta\mu(S,\theta)\,
  \left.\nabla_a q_\mu(S,a)\right|_{a=\mu(S,\theta)}\right].
\end{aligned}
$$

$\nabla_\theta\mu$ 的每一列是一个动作分量对 $\theta$ 的梯度。它把 Critic 给出的动作方向转换成 Actor 的参数方向。期望式保留了折扣访问权重归一化的系数。[Silver 等 · Deterministic Policy Gradient Theorem](https://proceedings.mlr.press/v32/silver14.pdf)

</div>
</div>

<div class="td-slide">
<div class="td-slide-title">Why Is There No Expectation over Actions?</div>
<div class="td-slide-body">

给定 $S=s$ 后，$\mu$ 已经确定了唯一动作 $a=\mu(s,\theta)$。因此只需先求 $q_\mu(s,a)$ 对 $a$ 的梯度，再在这个动作处取值，并用链式法则传回 $\theta$。动作已经由状态给定，外层只对状态取期望。

这使得 **off-policy** 实现可以让行为策略 $\beta$ 负责探索：Critic 用交互数据评估 $q_\mu$，Actor 在同一个状态上直接计算 $\mu(s,\theta)$。定理仍对 $\tilde\rho_\mu$ 取期望，若直接用行为策略的状态分布代替它，通常得到近似梯度。DPG 也可以用目标策略的状态样本做 on-policy 更新。[Silver 等 · On-Policy and Off-Policy Deterministic Actor–Critic](https://proceedings.mlr.press/v32/silver14.pdf)

</div>
</div>

### 7.3 The Algorithm of Deterministic Actor–Critic {#deterministic-actor-critic-algorithm}

<div class="td-slide">
<div class="td-slide-title">Gradient Ascent · 从期望到单个状态样本</div>
<div class="td-slide-body">

用上一个小节的策略梯度最大化 $J(\theta)$。令 $\mu_t=\mu(\cdot,\theta_t)$，沿用课件的更新写法，把固定系数 $1/(1-\gamma)$ 并入步长 $\alpha_\theta$。

$$
\theta_{t+1}
=\theta_t+\alpha_\theta
\mathbb E_{S\sim\tilde\rho_{\mu_t}}
\!\left[\nabla_\theta\mu(S,\theta_t)\,
\left.\nabla_a q_{\mu_t}(S,a)\right|_{a=\mu(S,\theta_t)}\right].
$$

用单个状态样本 $s_t$ 替代期望，得到随机梯度上升的形式。

$$
\theta_{t+1}
=\theta_t+\alpha_\theta\nabla_\theta\mu(s_t,\theta_t)\,
\left.\nabla_a q_{\mu_t}(s_t,a)\right|_{a=\mu(s_t,\theta_t)}.
$$

</div>
</div>

<figure>
  <img src="./resources/actor-critic/deterministic-actor-critic-pseudocode.webp" alt="课件原版 Deterministic Actor–Critic 伪代码。按行为策略采样，计算动作价值的 TD error，先更新 Critic，再用更新后的 Critic 对目标动作求导来更新 Actor。" width="1652" height="1270" loading="lazy">
</figure>

图中 Initialization 的 $v(s,w_0)$ 是记号笔误，后续的 TD error 和 Actor 更新用的是动作价值函数 $q(s,a,w)$，因此应初始化 $q(s,a,w_0)$。

- **TD error**。执行 $\beta$ 选出的 $a_t$，用 $q(s_t,a_t,w_t)$ 作为当前预测。下一状态的动作取目标策略输出 $\mu(s_{t+1},\theta_t)$。终止转移的目标只取 $r_{t+1}$。
- **Critic**。用 TD error 更新动作价值参数，得到 $w_{t+1}$。
- **Actor**。用更新后的 Critic，在当前状态的目标动作 $a=\mu(s_t,\theta_t)$ 处求 $\nabla_a q(s_t,a,w_{t+1})$，再传回策略参数。这里的目标动作可能与交互样本中的 $a_t$ 不同。

<div class="td-slide">
<div class="td-slide-title">Remarks</div>
<div class="td-slide-body">

- **行为策略与目标策略**。这是一个 off-policy 实现，负责采样的 $\beta$ 可以不同于要改进的 $\mu$。
- **探索**。也可以在目标动作上加噪声，让实际执行的动作是 $\mu(s_t,\theta_t)+\varepsilon_t$。
- **怎样表示 $q(s,a,w)$？**
  - **Linear function**。取 $q(s,a,w)=\phi(s,a)^\top w$，其中 $\phi(s,a)$ 是状态动作对的特征向量。[DPG 原论文](https://proceedings.mlr.press/v32/silver14.pdf)
  - **Neural networks**。Deep Deterministic Policy Gradient（DDPG）用深度网络表示 Actor 和 Critic。[DDPG 原论文](https://arxiv.org/abs/1509.02971)

</div>
</div>

<span id="dpg-to-sac"></span>

## 8. Deep Deterministic Policy Gradient（DDPG） {#ddpg}

DDPG 保留 DPG 的**确定性 Actor 更新方向**，加入了第 8 课已经见过的经验回放和目标网络。现在同一条交互可以多次训练，而 Critic 的 bootstrap 目标由缓慢更新的目标 Actor 和目标 Critic 算出。

### 8.1 为什么给 DPG 加回放和目标网络？

<div class="td-slide">
<div class="td-slide-title">动机 · 延续 DQN 的两项设计</div>
<div class="td-slide-body">

DPG 给出了 Actor 的更新方向。用深度网络表示 Critic 时，训练目标会移动，连续交互得到的转移也往往相似。第 8 课 DQN 的两项设计正好能接到这一步。**经验回放**允许多次复用转移；**目标网络**提供缓慢变化的下一步目标。

</div>
</div>

### 8.2 什么动作进入 TD 目标？

<div class="td-slide">
<div class="td-slide-title">Critic 与 Actor 使用的动作</div>
<div class="td-slide-body">

在 DDPG 中，用加噪声的行为动作采集 $(s,a,r,s',d)$，其中 $d=1$ 表示真正终止。缓冲区里保存实际执行的 $a$。从中抽取小批量后，目标 Actor $\mu_{\bar\theta}$ 在下一状态给出动作，目标 Critic $Q_{\bar w}$ 评价它：

$$
y=r+\gamma(1-d)\,Q_{\bar w}(s',\mu_{\bar\theta}(s')).
$$

Critic 拟合 $Q_w(s,a)$ 到 $y$。Actor 在同一批状态上输出自己的动作，并沿 $\nabla_\theta\mu_\theta(s)\nabla_a Q_w(s,a)|_{a=\mu_\theta(s)}$ 改进。用 $0<\tau\ll 1$ 将目标参数缓慢移向在线参数，例如 $\bar w\leftarrow(1-\tau)\bar w+\tau w$，目标 Actor 同样处理。探索噪声太小可能覆盖不到替代动作，太大又会让很多训练样本来自目标策略很少使用的区域。 [DDPG 原论文](https://arxiv.org/abs/1509.02971)

</div>
</div>

### 8.3 完整训练回路

<div class="td-slide">
<div class="td-slide-title">Algorithm · 交互、回放、更新与同步</div>
<div class="td-slide-body">

1. 按带探索噪声的行为策略交互，把真实执行的动作和终止标记写入回放池。
2. 均匀抽取一批记录。用目标 Actor 和目标 Critic 计算 $y$，更新 Critic 时把 $y$ 当作固定的回归标签。
3. 将批中的状态重新送入在线 Actor，用在线 Critic 对这些**新输出的动作**求导，做梯度上升。
4. 更新两套目标参数，再采集下一条转移。

例如 $r=1$、$\gamma=0.9$，目标 Actor 给出的动作在目标 Critic 中值 $4$，则非终止样本的 $y=4.6$，终止样本的 $y=1$。同一个批次里，Critic 通过实际执行的 $a$ 学会评价行为数据，Actor 则用 $\mu_\theta(s)$ 问「我现在会选什么」。动作范围必须在采样和目标计算中保持一致。

</div>
</div>

## 9. Twin Delayed DDPG（TD3） {#td3}

TD3 继续使用 DDPG 的确定性 Actor、经验回放和目标网络，重点改的是**Critic 的估值如何影响 Actor**：两个 Critic 取较小目标、平滑目标动作、延迟策略更新，分别限制高估、尖锐估值和 Actor 对短期误差的追逐。

### 9.1 为什么 Actor 容易利用估值错误？

<div class="td-slide">
<div class="td-slide-title">动机 · 高估进入 Bootstrap</div>
<div class="td-slide-body">

DDPG 的 Actor 专门寻找 Critic 认为价值会上升的方向。若 Critic 凑巧在某些动作上估得太高，Actor 就可能走向那些动作；这个误差还会通过 bootstrap 进入下一轮目标。TD3（Twin Delayed DDPG）用三项改动处理这个反馈。

</div>
</div>

### 9.2 三项改动与 TD 目标

<div class="td-slide">
<div class="td-slide-title">Twin Critics · Smoothing · Delay</div>
<div class="td-slide-body">

- **双 Critic。** 用两个目标估计中的较小值构造 TD target，减弱单个 Critic 的过度乐观。若两者分别给出 $6$ 和 $4$，bootstrap 用 $4$。它也可能保守地低估。
- **目标策略平滑。** 在下一状态的目标动作上加入截断噪声，再将动作限制到有效范围。这样，Critic 的目标会反映邻近动作的价值，尖锐的估计峰值更难支配更新。这个噪声用于构造训练目标，采样时的探索噪声另有作用。
- **延迟 Actor 更新。** 两个 Critic 多更新几次，Actor 和目标网络再更新一次，给价值估计更多时间跟上。

$$
\begin{aligned}
a'&=\operatorname{clip}_{\mathcal A}\big(\mu_{\bar\theta}(s')+\operatorname{clip}(\xi,-c,c)\big),\\
y&=r+\gamma(1-d)\min_{i=1,2}Q_{\bar w_i}(s',a').
\end{aligned}
$$

训练时两个在线 Critic 都拟合同一个 $y$；延迟到 Actor 更新时，原算法用第一个在线 Critic 的动作梯度。平滑噪声大小涉及对邻近动作应有多相似的假设，更新间隔则影响 Critic 与 Actor 改进的相对速度。 [TD3 原论文](https://proceedings.mlr.press/v80/fujimoto18a.html)

</div>
</div>

### 9.3 何时更新哪套参数？

<div class="td-slide">
<div class="td-slide-title">Algorithm · Critic 快、Actor 慢</div>
<div class="td-slide-body">

1. 和 DDPG 一样采集转移并从回放池抽样。
2. 用平滑后的下一动作计算两个目标值，取较小值，构造一个共同的回归标签。
3. 每个训练步都用这个标签更新两个在线 Critic。若训练步尚未达到 Actor 更新间隔，就继续训练 Critic。
4. 到达更新间隔时，用第一个在线 Critic 更新 Actor，再软更新目标 Actor 和两个目标 Critic。

**手算检查。** 若两个目标 Critic 给出 $6$ 和 $4$，且 $r=1$、$\gamma=0.9$、转移未终止，两者的回归目标都是 $4.6$。两个 Critic 的损失一般不同，因为它们对同一条行为数据的当前估计不同。增加延迟间隔能降低 Actor 对短期估值波动的响应，也会降低策略更新频率。

</div>
</div>

## 10. Soft Actor–Critic（SAC） {#sac}

接着 TD3 看，SAC 也用经验回放和双 Critic，但把学习目标推进到**策略怎样主动保留探索**：用随机 Actor，并在目标中加入熵奖励。这个变化既进入 Critic 的下一步价值，也进入 Actor 的训练损失。这里按共享机制串联两种方法。

### 10.1 为什么把探索放进目标？

<div class="td-slide">
<div class="td-slide-title">Maximum Entropy · 回报与策略熵</div>
<div class="td-slide-body">

DDPG 和 TD3 的目标 Actor 给出一个确定性动作，采样时可以额外加噪声。如果希望策略自己控制动作分布的宽窄，就需要给分布的随机性一个学习信号。**Soft Actor–Critic（SAC）** 在回报目标中加入策略熵，温度 $\alpha$ 决定探索在目标中的权重。

$$
J_{\mathrm{soft}}(\pi)=\mathbb E_\pi\!\left[
\sum_{t\ge0}\gamma^t\big(r_{t+1}-\alpha\log\pi(a_t\mid s_t)\big)
\right].
$$

</div>
</div>

### 10.2 软 Critic 与随机 Actor 怎么更新？

<div class="td-slide">
<div class="td-slide-title">Soft Bellman Target · 加入熵项</div>
<div class="td-slide-body">

对给定状态取动作期望，$-\mathbb E[\log\pi(a\mid s)]$ 就是策略熵。软价值因而包含「动作价值加上熵奖励」。对连续动作的常用双 Critic 版本，在下一状态按当前随机策略抽取 $a'$，计算

$$
y=r+\gamma(1-d)\left[
\min_{i=1,2}Q_{\bar w_i}(s',a')-\alpha\log\pi_\theta(a'\mid s')
\right].
$$

两个 Critic 用回放数据拟合目标；Actor 在回放状态上最小化 $\alpha\log\pi_\theta(a\mid s)-\min_i Q_{w_i}(s,a)$ 的期望。连续动作下可把 $a$ 写成由状态、参数和独立噪声共同确定的可微函数，用重参数化把梯度从动作传回策略。自动温度版本用目标熵调节 $\alpha$，让策略在追求回报时保留适量随机性。 [SAC 与自动温度原论文](https://arxiv.org/abs/1812.05905)

</div>
</div>

### 10.3 完整训练回路

<div class="td-slide">
<div class="td-slide-title">Algorithm · 回放、重参数化与温度</div>
<div class="td-slide-body">

1. 从随机策略采样行为动作，收集转移并存入回放池。
2. 抽取小批量，在下一状态用当前 Actor 采样 $a'$。用目标 Critic 和 $a'$ 的 log-probability 算软 TD 目标，再用它回归两个在线 Critic。
3. 在批中的当前状态重新采样动作，最小化 Actor 损失。连续有界动作通常把高斯样本经 $\tanh$ 压到动作范围，计算 log-probability 时要包含变换的 Jacobian 修正。
4. 若温度可学，用熵约束来调节它，并软更新两个目标 Critic。这个写法的下一动作由当前 Actor 提供。

**数值直觉。** 在一个离散动作例子里，若两个动作 Q 值分别是 $2$ 和 $1$，令 $\alpha=1$，最大化期望 Q 加熵的概率比为 $e^{2-1}\approx2.72$。好动作更常被选到，另一个动作仍有采样机会。温度趋近零时，目标更接近只挑高价值动作。实际连续控制还要结合奖励尺度与动作分布观察熵。

</div>
</div>

## 11. 如何把算法用在同一个问题上？ {#actor-critic-practice}

先确定要观察哪种失败，再选改动。

- **策略变化太快。** 对同一批 rollout 记录优势、概率比和 KL。用 A2C 作为基线，换成 PPO 时观察概率比是否大幅漂移，并区分 GAE 的作用和裁剪的作用。
- **交互得来的数据很贵。** 连续动作问题上可比较 DDPG、TD3 与 SAC。固定交互预算和评估协议，分别看回报、Critic 估计与实际回报的差距，以及不同随机种子下的波动。
- **并行采样跟不上学习器。** A3C 展示了异步更新的做法；IMPALA 将采样器和学习器进一步解耦。采样策略可能落后于学习器，V-trace 用截断重要性比率校正多步价值目标。它处理的是策略版本滞后这一类问题。 [IMPALA 原论文](https://proceedings.mlr.press/v80/espeholt18a.html)

**自检。** 给定一条转移，分别指出 A2C、PPO 和 TD3 的 Critic 目标用哪些量，Actor 更新又用哪些量。然后改动 PPO 的优化轮数或 TD3 的 Critic 更新间隔，先写下预期，再检查数据是否支持。
