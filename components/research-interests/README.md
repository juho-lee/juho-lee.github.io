# Research Interests

Open example.html to try the embedded version. original.html contains the standalone design. Both work offline.

Copy research-interests.js into your site's static assets. Replace the existing research list with the following, adjusting the script path for your site.

```html
<script defer src="./research-interests.js"></script>
<research-interests></research-interests>
```

Keep the existing section heading if needed. It uses Shadow DOM, inherits the body font, and adapts to the width of its parent. Set --research-heading and --research-ink on research-interests to customize the heading font stack and text color. Edit topics in the JS file to change the six titles and captions. The figures illustrate concepts using synthetic data.

For Codex, inspect the existing site and its conventions first. Preserve navigation, other sections and typography. Keep all six illustrations and interactions. Check narrow and wide layouts, keyboard and touch interaction, and the existing build. Report changes before deploying.

Figure 03 illustrates in-context prediction with three independent datasets and a shared query. Its curves are computed by Gaussian process regression with a squared exponential kernel. The neural network is schematic.
