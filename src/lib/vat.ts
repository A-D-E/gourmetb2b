// VAT/MwSt utilities for B2B pricing

export const VAT_RATE = 0.19; // 19% German VAT rate

export const calculateNetPrice = (grossPrice: number): number => {
  return grossPrice / (1 + VAT_RATE);
};

export const calculateVatAmount = (grossPrice: number): number => {
  const netPrice = calculateNetPrice(grossPrice);
  return grossPrice - netPrice;
};

export const formatPriceWithVat = (grossPrice: number): {
  net: string;
  vat: string;
  gross: string;
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
} => {
  const netAmount = calculateNetPrice(grossPrice);
  const vatAmount = calculateVatAmount(grossPrice);
  
  return {
    net: `€${netAmount.toFixed(2)}`,
    vat: `€${vatAmount.toFixed(2)}`,
    gross: `€${grossPrice.toFixed(2)}`,
    netAmount,
    vatAmount,
    grossAmount: grossPrice
  };
};

export const formatB2BPrice = (grossPrice: number, showDetailed: boolean = true): { main: string; sub: string } => {
  const { netAmount, vatAmount } = formatPriceWithVat(grossPrice);
  
  if (!showDetailed) {
    return {
      main: `€${grossPrice.toFixed(2)}`,
      sub: ''
    };
  }
  
  return {
    main: `€${netAmount.toFixed(2)}`,
    sub: `UmSt. 19%: €${vatAmount.toFixed(2)}`
  };
};

export const calculateTotalVat = (items: Array<{ price: number; quantity: number }>): {
  totalNet: number;
  totalVat: number;
  totalGross: number;
} => {
  let totalNet = 0;
  let totalVat = 0;
  let totalGross = 0;
  
  items.forEach(item => {
    const itemTotal = item.price * item.quantity;
    const { netAmount, vatAmount } = formatPriceWithVat(itemTotal);
    
    totalNet += netAmount;
    totalVat += vatAmount;
    totalGross += itemTotal;
  });
  
  return {
    totalNet,
    totalVat,
    totalGross
  };
};