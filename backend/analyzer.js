function analyze(data, column, rule) {
  const values = data
    .map(row => row[column])
    .filter(v => v !== undefined && v !== "");

  if (rule === "count") {
    return { total: values.length };
  }

  if (rule === "unique") {
    return [...new Set(values)];
  }

  if (rule === "frequency") {
    const freq = {};
    values.forEach(v => {
      freq[v] = (freq[v] || 0) + 1;
    });
    return freq;
  }
}

module.exports = analyze;
