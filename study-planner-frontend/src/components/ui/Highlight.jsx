// Escape characters that have special meaning in regular expressions
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const Highlight = ({ text, query }) => {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(escapeRegExp);
  if (!text || terms.length === 0) return text;

  // Splitting with a capture group keeps the matches: every odd item is a match
  const parts = text.split(new RegExp(`(${terms.join("|")})`, "gi"));
  return parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part));
};

export default Highlight;