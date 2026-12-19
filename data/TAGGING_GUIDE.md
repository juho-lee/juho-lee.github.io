# Publication topic tagging guide

This file tells a reviewer (person or model) how to assign topic tags to publications.

## Files

- `data/topics.js`: the topic list. Each topic has a `key`, a full `label`, a `short` label and an icon. Do not change it.
- `data/publications.js`: the publications. Each entry has a `tags` array of topic keys. This is the field to review.

Leave every other field and the file's formatting as they are. Change only the `tags` lines.

## Topic keys

| key | label | short |
|---|---|---|
| `bdl` | Bayesian Deep Learning | BDL |
| `predictive` | Predictive Bayes for Large-Scale Models | Pred |
| `fmsi` | Foundation Models for Statistical Inference | FM |
| `agents` | Self-Improving AI Agents | SI |
| `safety` | AI Safety and Alignment | Safety |
| `weather` | AI for Weather Forecasting | WX |
| `etc` | Other topics | etc |

## Rules

- Every paper has at least one tag. Use `etc` when no topic fits.
- `etc` is never combined with another tag.
- Use one tag by default. Add a second only when the paper is clearly about both topics, not just related to the second.
- Use the paper's abstract, not only its title. Each entry's `links` array points to arXiv or OpenReview.
- Tags describe the paper's main contribution, not the methods it uses along the way. For example, a paper that uses Bayesian optimization as a tool is not BDL for that reason alone.

## Topic boundaries the author has decided

- **BDL:** Bayesian neural networks, posterior sampling and SG-MCMC, ensembles seen as approximate Bayesian inference, Bayesian pseudo-coresets, Gaussian process views of neural networks, and uncertainty in deep networks.
- **Bayesian nonparametrics are `etc`:** completely random measures, Pitman–Yor and Chinese restaurant processes, normalized random measures, power-law graph models, Lévy processes and Bayesian clustering models. These are older work and are tagged `etc` on purpose.
- **Pred:** quantifying epistemic uncertainty from a model's predictions without a prior over its parameters: martingale posteriors, predictive resampling, coherence of predictive beliefs, and calibration and confidence of LLMs or large forecasters.
  - "Functional Martingale Coherence and Amortized Uncertainty for Frozen Forecasters" is Pred only. It is not a weather paper.
- **FM:** neural processes, prior-fitted networks, amortized inference such as amortized clustering, and meta-learning or few-shot learning. Papers in the neural process or meta-learning line belong here almost always.
- **SI:** agents and models that generate their own experience and learn from it: synthetic data, environment generation, self-play, agentic world models, on-policy or multi-teacher distillation for agents, reward-guided self-refinement, and pruning or compressing LLM agents.
  - "Generative Active Learning via Bayesian Acquisition …" is SI only, because it is about synthesizing data.
- **Safety:** keeping capable AI systems safe and aligned with human values: red-teaming, safety guard models, concept erasure and safeguards for generative models, adversarial attacks and defenses, and alignment to human preferences for safety.
- **Generic post-training is `etc`:** post-training or model-merging techniques whose goal is not safety or alignment, such as "Mixture-Trained Merging for Unified Multi-Objective Models".
- **Robustness is `etc`:** robust fine-tuning, out-of-distribution generalization (for example OOD QA) and spurious-correlation work.
- **WX:** weather and climate forecasting models, including numerical weather prediction components. Other PDE or scientific ML work is `etc`.
- **Also `etc`:** architecture papers such as the Set Transformer and set encoders, diffusion and stochastic optimal control methods without one of the topics above, time series, video, speech, equivariance, continual learning, federated learning and datasets.

## Output

1. Edit the `tags` lines in `data/publications.js`.
2. Return a list of every paper whose tags changed, with old tags, new tags and a one-line reason.
3. List separately the papers you were unsure about, with the options you considered.
