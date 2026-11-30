import type { CatalogAlgorithmDefinition } from "../../types.js";

export const minimumSizeSubarraySumProblem = {
  id: "algorithms.minimum-size-subarray-sum",
  slug: "minimum-size-subarray-sum",
  title: "Minimum Size Subarray Sum",
  summary: "Find the shortest contiguous window whose sum reaches the target.",
  difficulty: "Medium",
  subjectId: "algorithms",
  topicId: "sliding-window",
  kind: "catalog-algorithm",
  entryFunction: "minSubArrayLen",
  inputError:
    "Use an integer target from 1 through 1,000,000,000 and a JSON array of 1–100,000 integers from 1 through 10,000.",
  parameters: [
    { name: "target", type: "integer", min: 1, max: 1_000_000_000 },
    {
      name: "nums",
      type: "integers",
      minLength: 1,
      maxLength: 100_000,
      min: 1,
      max: 10_000,
    },
  ],
  starterCode: `function minSubArrayLen(target, nums) {
  // Return the length of the shortest qualifying subarray.
}`,
  samples: [
    {
      id: "shortest-window",
      input: { args: [8, [2, 1, 7, 2, 4]] },
      expected: 2,
      explanation: "[7, 2] sums to 9, and no single value reaches 8.",
    },
    {
      id: "single-value",
      input: { args: [6, [1, 6, 2]] },
      expected: 1,
      explanation: "The single value 6 reaches the target.",
    },
    {
      id: "unreachable-target",
      input: { args: [12, [2, 3, 4]] },
      expected: 0,
      explanation: "Even the whole array sums to only 9.",
    },
  ],
  constraints: [
    "1 ≤ target ≤ 1,000,000,000.",
    "1 ≤ nums.length ≤ 100,000.",
    "Every element of nums is an integer from 1 through 10,000.",
  ],
  hints: [
    "Keep a running sum as you extend the window to the right.",
    "All values are positive, so removing the leftmost value always reduces the sum.",
    "Whenever the sum reaches the target, record the current length and keep shrinking from the left while the window qualifies.",
  ],
  solution: `function minSubArrayLen(target, nums) {
  let left = 0;
  let sum = 0;
  let shortest = nums.length + 1;

  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];

    while (sum >= target) {
      shortest = Math.min(shortest, right - left + 1);
      sum -= nums[left];
      left++;
    }
  }

  return shortest <= nums.length ? shortest : 0;
}`,
  solutionExplanation:
    "Extend the window one value at a time. Once it reaches the target, try every shorter window ending at the same position until removing another value brings the sum below the target. An earlier left edge cannot improve on a length already recorded. Both edges only move forward, so the algorithm takes O(n) time and uses O(1) extra space.",
} satisfies CatalogAlgorithmDefinition;
