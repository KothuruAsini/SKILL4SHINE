export const zigzagOptionOrder = (options = [], questionIndex = 0) => {
  const list = [...options];
  if (list.length <= 1) return list;

  const mid = Math.ceil(list.length / 2);
  const left = list.slice(0, mid);
  const right = list.slice(mid);
  const zigzag = [];

  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    if (i < left.length) zigzag.push(left[i]);
    if (i < right.length) zigzag.push(right[i]);
  }

  const shift = questionIndex % zigzag.length;
  if (!shift) return zigzag;
  return [...zigzag.slice(shift), ...zigzag.slice(0, shift)];
};
