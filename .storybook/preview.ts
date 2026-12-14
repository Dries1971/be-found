import type { Preview } from "@storybook/nextjs-vite";
import { createElement } from "react";
import { NextIntlClientProvider } from "next-intl";
import en from "../src/messages/en.json";
import "../src/app/globals.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
    backgrounds: { disable: true },
    layout: "centered",
  },
  globalTypes: {
    theme: {
      description: "Theme mode",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "dark",
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme || "dark";
      document.documentElement.classList.toggle("dark", theme === "dark");
      // Components use locale-aware links (next-intl), which need an intl context
      return createElement(NextIntlClientProvider, { locale: "en", messages: en }, createElement(Story));
    },
  ],
};

export default preview;
