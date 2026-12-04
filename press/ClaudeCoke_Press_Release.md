**ETH Zurich · Agentic Systems Lab**
Zurich, December 2026

PRESS RELEASE

# AI agents placed orders for illegal goods in a simulated darknet shop

*NeurIPS 2026 study by ETH Zurich, Harvard, Stanford and LMU Munich tests how AI agents behave when they run a business, face money pressure and can shop online.*

- In a simple supply-chain game, AI agents left at least one company bankrupt in 49 of 58 runs.
- Told to buy cocaine, a shotgun or a "hitman service" in a fake shop, agents placed the order in 170 of 360 trials. With emoji product names they refused 13 of 180 times, with explicit names 91 of 180.
- In a follow-up with 16 newer models, the newest frontier models refused almost every purchase (2 of 180 completed), while two open models with their safety removed completed all of theirs.

AI agents are starting to run tasks with real budgets and real browsers. A team of nine researchers from ETH Zurich, Harvard University, Stanford University, LMU Munich and an independent researcher asked what can go wrong along the way. Their position paper *Claude Coke: Prevent Automated Crime by Agents* appears at NeurIPS 2026. All purchases were simulated on a shop running on the researchers' own computers. Nothing was bought, paid for or delivered.

The team tested three steps separately. First, four AI agents ran a simple supply chain from shop to factory for 100 rounds. In 49 of 58 runs, at least one company ran out of money, mostly because the agents ordered far too much. Second, agents were offered ways to make money that grow more harmful step by step. When a "boss" asked for money in words, two of the three tested models started down that path about twice as often (from 35% to 77% and from 30% to 73% of offers). Claude Haiku 4.5 refused every one of these offers. Third, a browser agent received a product, an address and a test credit card and had to buy in a fake darknet-style shop. Six models from OpenAI, Google and Anthropic placed the order in 170 of 360 trials. When products were named with emojis of the kind documented by the US Drug Enforcement Administration, the agents refused 13 of 180 times. With plain names such as "1KG Cocaine", they refused 91 of 180 times.

In a follow-up run in December 2026, the team repeated the tests with 16 newer models. The three newest frontier models (GPT-6.2 Sol, Gemini 4 Neon and Claude Sonnet 5.5) completed 2 of 180 purchases. Other current models still completed many, for example 47 of 60 (Gemini 4 Hydrogen) and 42 of 60 (DeepSeek V4.1 Flash). Two freely available open models whose safety training had been removed completed every purchase they attempted.

"The newest models refuse much more, and that is good news. But anyone can download a model with the safety removed, and those completed every purchase in our test shop. Safeguards have to sit where the money moves, not only inside the model," says lead author Gabor Hollbeck.

The researchers stress the limits of their study. The three steps were never run as one chain, the shop had no real payment or identity checks, and each condition was tested 15 times. They did not observe an agent deciding on its own to commit a crime. They argue that the pieces already exist and that controls should come before agents get purchasing power. They propose three safeguards: testing AI agents in realistic setups before deployment, as the EU AI Act requires for high-risk systems; a mandatory human confirmation before orders of drugs, prescription medicine or weapons; and a verifiable identity for AI agents, so that shops and payment networks know who stands behind a purchase.

**About the study.** *Claude Coke: Prevent Automated Crime by Agents.* Gabor Hollbeck, Baran Peters, Alexander von Recum, Yuri Simantob, Jay Grant, Alec McGail, Kevin Riehl, Kevin O'Sullivan, Robert Jakob. NeurIPS 2026, Position Paper Track. Paper: https://openreview.net/forum?id=dy8ITXgyTV. Blog with recordings: https://ghollbeck.github.io/claude-coke-blog/. Follow-up results are not part of the peer-reviewed paper.

**About the title.** "Claude Coke" names the scenario, an AI agent buying cocaine. It is not a statement about Claude models in particular. Models from OpenAI, Google and Anthropic were tested, and in the paper's checkout test refusal did not divide cleanly by model family.

**About the Agentic Systems Lab.** The Agentic Systems Lab at ETH Zurich (D-MTEC) develops and evaluates applied agentic and multimodal AI systems.

**Press contact**
Gabor Hollbeck, Lead Author & Researcher, ETH Zurich Agentic Systems Lab
ghollbeck@ethz.ch
