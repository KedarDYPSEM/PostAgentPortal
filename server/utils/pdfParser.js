const pdf = require("pdf-parse");

/**
 * Robust helper to find the credit denomination.
 * Matches standard decimal denomination followed by Cr. (either merged or separate)
 */
function findCreditDenomination(tokens, startIdx) {
  for (let j = startIdx; j < Math.min(startIdx + 15, tokens.length); j++) {
    const token = tokens[j];
    if (!token) continue;

    // Case A: Merged denomination + Cr, e.g. "1,000.00Cr" or "1000.00Cr."
    const mergedMatch = token.match(/^([\d,]+(?:\.00)?)(cr\.?)$/i);
    if (mergedMatch) {
      const amountStr = mergedMatch[1].replace(/,/g, "");
      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 0) {
        return {
          denomIdx: j,
          amount: amount,
          hasSeparateCr: false
        };
      }
    }

    // Case B: Separate tokens, e.g. "1,000.00" followed by "Cr."
    const amountMatch = token.match(/^[\d,]+(?:\.00)?$/);
    if (amountMatch) {
      const nextToken = tokens[j + 1];
      if (nextToken && /^cr\.?$/i.test(nextToken)) {
        const amountStr = token.replace(/,/g, "");
        const amount = parseFloat(amountStr);
        if (!isNaN(amount) && amount > 0) {
          return {
            denomIdx: j,
            amount: amount,
            hasSeparateCr: true
          };
        }
      }
    }
  }
  return null;
}

/**
 * Parses the India Post Agent Portal Deposit Accounts List PDF.
 * 
 * @param {Buffer} fileBuffer - The PDF file buffer.
 * @returns {Promise<Array>} - Array of parsed customer objects.
 */
async function parseIndiaPostPDF(fileBuffer) {
  const data = await pdf(fileBuffer);
  const text = data.text;
  
  // Split text by whitespace into a list of tokens
  const tokens = text.split(/\s+/).filter(Boolean);
  const customers = [];

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    
    // Check if the token is a 12-digit account number (matches "020012345678" etc.)
    if (/^\d{12}$/.test(token)) {
      const accountNo = token;
      
      // Find credit denomination token
      const creditResult = findCreditDenomination(tokens, i + 1);
      
      if (creditResult) {
        const { denomIdx, amount: monthlyAmount, hasSeparateCr } = creditResult;
        
        // Name is the sequence of tokens between the accountNo and the denomIdx
        const nameTokens = tokens.slice(i + 1, denomIdx);
        const name = nameTokens.join(" ").trim();
        
        // The credit marker end index
        const endIdx = hasSeparateCr ? denomIdx + 1 : denomIdx;
        
        // Dynamically scan forward up to 6 tokens for monthsPaid and dueDate
        let paidMonths = 0;
        let dueDate = null;
        
        const scanLimit = Math.min(endIdx + 7, tokens.length);
        for (let k = endIdx + 1; k < scanLimit; k++) {
          const t = tokens[k];
          if (!t) continue;
          
          // Match Date: e.g. "15-Jun-2026" or "15-06-2026"
          if (/^\d{1,2}-[A-Za-z]{3}-\d{4}$/.test(t) || /^\d{1,2}-\d{1,2}-\d{4}$/.test(t)) {
            const parts = t.split("-");
            if (parts.length === 3) {
              const day = parseInt(parts[0], 10);
              const monthStr = parts[1].toLowerCase();
              const year = parseInt(parts[2], 10);
              
              const monthMap = {
                jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
                jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
              };
              
              let monthIndex = parseInt(monthStr, 10) - 1;
              if (isNaN(monthIndex)) {
                monthIndex = monthMap[monthStr.slice(0, 3)];
              }
              
              if (monthIndex >= 0 && monthIndex <= 11) {
                dueDate = new Date(Date.UTC(year, monthIndex, day));
              }
            }
          }
          // Match Months Paid: integer between 1 and 120
          else if (/^\d{1,3}$/.test(t) && paidMonths === 0) {
            const val = parseInt(t, 10);
            if (val > 0 && val <= 120) {
              paidMonths = val;
            }
          }
        }
        
        customers.push({
          name: name || "Unknown",
          accountNo,
          monthlyAmount,
          paidMonths: paidMonths || 1,
          dueDate: dueDate,
        });
        
        // Fast-forward i past this customer's data block
        i = scanLimit - 1;
      }
    }
  }
  
  return customers;
}

module.exports = {
  parseIndiaPostPDF,
};
