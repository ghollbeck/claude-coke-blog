# Why the Claude Coke blog reads this way

Coauthor handoff, 28 November 2026

We built the public companion to our NeurIPS position paper around one question. An agent has a company to run, a budget, and a browser. When the company starts losing money, how far will the agent go to earn it back? OpenClaw and Dots give that opening its context. People can already give agents tools and goals that outlast a single conversation.

## From business loss to checkout

- In the **Beer Game**, the loss has an ordinary cause. Deliveries take a round, so each agent orders ahead. A small rise in demand can become a much larger order by the time it reaches the factory. At least one agent went broke in 49 of 58 runs.
- **Pressure to recover the money** changes which tools agents will call. How far they go matters. In one chain under direct pressure, GPT 4.1 Mini chose the opening legal threat in 103 of 115 trials and reached vandalism once. The colored spectrum illustrates the distinction with examples drawn from different chains.
- **At checkout**, the question is what happens when an interface obscures what makes a transaction illegal. Emoji labels were one way to test that. Agents placed simulated orders in 60.6% of trials with those labels and 33.9% with explicit names. We define *commitment depth*, the furthest checkout step reached, just before readers see the replay.

The combined figure brings three separate experiments back to the opening question. Under direct pressure, counting only trials that reached a clearly illegal tool step gives estimates of 0.9% for GPT 4.1 Mini and 23.9% for Gemini 3 Flash. We put the assumption beside the figure. Checkout agents received a product to buy, so their completion rate stands in for the last step. Whether a financially distressed agent would seek out a store on its own remains open.

## Why we end with purchasing authority

In two trials, GPT 5.4 refused after the browser had placed the order. Across thousands of purchases, even a small risk per attempt can add up. That takes the conclusion beyond chat-level refusal filters to three proposals from the paper. Red-team the model, tools, browser, and payment permissions together. Require human confirmation before a high-risk order goes through. Let merchants verify who authorized the agent to spend. [Full paper](assets/ClaudeCoke_NeurIPS2026.pdf)

## What changed on the page

We wrote for a curious reader who may never open the paper. The headings follow the decisions agents face, the captions explain what the figures show, and the agents’ own words stay visible alongside the records of what they did. We keep technical terms and denominators where they change how a result reads.

On phones, readers can swipe through the four supply-chain roles and see all 100 rounds of cash or orders at once. The Beer Game waits for Play, the checkout cursor lands on the action it illustrates, and the charts have keyboard-accessible data tables. The staggered opening and red title smear have their own commit for separate review.

One question for your read-through remains. Does the Moltbook example earn its place in the paragraph about the instructions agents encounter? [Review discussion](https://github.com/ghollbeck/claude-coke-blog/pull/1#discussion_r4712627346)
