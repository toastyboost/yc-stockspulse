import { dictionary } from "./constants";


const defaultOptions = {
  currency: "RUB",
};

export const to = {
  price: ({ value, isCurrency }: { value: number; isCurrency?: boolean }) => {
    const v = Math.abs(value);

    let maximumFractionDigits = 1;
    let minimumFractionDigits = 1;

    if (v < 10) {
      if (v > 1) {
        maximumFractionDigits = 2;
        minimumFractionDigits = 2;
      }
      if (v < 1) {
        maximumFractionDigits = 6;
        minimumFractionDigits = 6;
      }
    }

    const str = new Intl.NumberFormat("ru-Ru", {
      style: isCurrency ? "currency" : "decimal",
      currency: "RUB",
      maximumFractionDigits,
      minimumFractionDigits,
    }).format(value);

    return str;
  },
  change: ({
    value,
    withSign = true,
  }: {
    value: number;
    withSign?: boolean;
  }) => {
    const options: any = {
      style: "percent",
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
      signDisplay: "exceptZero",
      ...defaultOptions,
    };

    // добавить в ряд чтобы числа с одинаково занимали место в столбике

    const str = new Intl.NumberFormat("en-EN", options).format(value / 100);

    if (withSign === false) {
      return str.replace("-", "").replace("+", "");
    }

    return str;
  },
  volume: ({
    value,
    isCurrency,
    isCompact,
    map,
  }: {
    value: number;
    isCurrency?: boolean;
    isCompact?: boolean;
    map?: (value: string) => string;
  }) => {
    const options: any = {
      style: isCurrency ? "currency" : "decimal",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
      ...defaultOptions,
    };

    if (isCompact) {
      options.notation = "compact";
      options.maximumFractionDigits = 1;
      options.minimumFractionDigits = 1;
    }

    const str = new Intl.NumberFormat("ru-RU", options).format(value);

    return map ? map(str) : str;
  },
  roman: (num: number) => {
    let lookup: Record<string, number> = {
      M: 1000,
      CM: 900,
      D: 500,
      CD: 400,
      C: 100,
      XC: 90,
      L: 50,
      XL: 40,
      X: 10,
      IX: 9,
      V: 5,
      IV: 4,
      I: 1,
    },
      roman = "",
      i;

    for (i in lookup) {
      while (num >= lookup[i]) {
        roman += i;
        num -= lookup[i];
      }
    }
    return roman;
  },
  direction: ({
    value,
    type,
  }: {
    value: number;
    type: "symbol" | "arrow" | "emoji";
  }) => {
    if (value > 0) {
      if (type === "emoji") return "🟢";
      if (type === "symbol") return "+";
      if (type === "arrow") return "↑";
    }

    if (value < 0) {
      if (type === "emoji") return "🔴";
      if (type === "symbol") return "-";
      if (type === "arrow") return "↓";
    }

    if (value === 0) {
      if (type === "emoji") return "🔴";
      if (type === "symbol") return " ";
      if (type === "arrow") return "∙";
    }
    return value;
  },
};

export function trim(name: string, data: string[][]) {
  return data
    .reduce((acc, [search, replace]) => {
      return acc.replace(search, replace);
    }, name)
    .trim()
    .replace(/ +(?= )/g, "");
}

export const instrumentName = (name: string) =>
  trim(name, dictionary.names.short);

export function capitalize(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

export function trimHTMLToText(html: string) {
  return html.replace(/<[^>]+>/g, "");
}
