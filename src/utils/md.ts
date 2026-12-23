const link = ({
  label,
  url,
  prefix,
  suffix,
}: {
  label: string;
  url: string;
  prefix?: string;
  suffix?: string;
}) => `[${prefix || ""}${label}${suffix || ""}](${url})`;

export const br = `\n\n`;
export const n = `\n`;

export const code = {
  open: "`",
  close: "`",
};

export const bold = {
  open: "*",
  close: "*",
};

export const md = {
  link,
};
