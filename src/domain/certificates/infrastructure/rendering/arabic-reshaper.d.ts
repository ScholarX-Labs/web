declare module "arabic-reshaper" {
  interface ArabicReshaperModule {
    convertArabic(text: string): string;
    convertArabicBack(text: string): string;
  }

  const arabicReshaper: ArabicReshaperModule;
  export = arabicReshaper;
}
