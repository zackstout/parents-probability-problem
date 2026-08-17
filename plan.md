# Probability/Statistics simulation problem

We want to investigate the following problem.

Suppose people's ages are measured in an integer number of days. We also care about the integer number of years, as the main age count.

Consider a family consisting of two parents, and two children.

We want to know: what is the likelihood that an arbitrary family will satisfy this condition: at some point in time, each parent is exactly double the Year integer age of one of the children, and both children are covered.

Here is an example:

- One parent is 66, the other is 68. One child is 33, the other is 34. There will be a certain range of dates where this is true.

For each generated family, there will be a span of time (possibly null) where they will satisfy this condition. We want to measure this range for each family.

## Generating the simulation

1. Select the older parent. Age should be 20 to 60 in years. Should pick a day integer.
2. Select the younger parent. Age should be 20 to 60 years, but also younger than the older parent.
3. Select the older child. Age should be at most the younger parent's age, minus 16. That is, the youngest birth age we should consider is 16.
4. Select the younger child. Age should be at most the older child's age.

Then, determine the date range (if any) where the desired condition applies: for each child, one of the parents is exactly double its age.
