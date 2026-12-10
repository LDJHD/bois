export {};

type KkiapaySuccessResponse = {
  transactionId: string;
  [key: string]: unknown;
};

type KkiapayWidgetOptions = {
  amount: number;
  api_key?: string;
  key?: string;
  sandbox?: boolean;
  email?: string;
  phone?: string;
  name?: string;
  partnerId?: string;
  data?: string;
  callback?: string;
  theme?: string;
  position?: "center" | "left" | "right";
  paymentmethod?: "momo" | "card" | "wallet";
  countries?: string[];
};

declare global {
  interface Window {
    openKkiapayWidget?: (options: KkiapayWidgetOptions) => void;
    addKkiapayListener?: (
      event: "success" | "failed" | "closed",
      handler: (response: KkiapaySuccessResponse) => void,
    ) => void;
    removeKkiapayListener?: (
      event: "success" | "failed" | "closed",
      handler: (response: KkiapaySuccessResponse) => void,
    ) => void;
  }
}
