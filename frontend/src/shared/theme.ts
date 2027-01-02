import {
  type CSSVariablesResolver,
  createTheme,
  type MantineColorsTuple,
} from "@mantine/core";

// 蜜柑（みかん）：主な色。6番が #F08300（画面設計書 3.3）
const mikan: MantineColorsTuple = [
  "#fff4e2",
  "#ffe8cc",
  "#ffd09a",
  "#ffb664",
  "#ffa037",
  "#ff9218",
  "#f08300",
  "#d67300",
  "#bf6500",
  "#a55500",
];

// ダークモードの色（画面設計書 3.3）。Mantine はこの番号の色を決まった所に使う
const dark: MantineColorsTuple = [
  "#e6e9e4", // 0：文字（藍墨）
  "#c5cac1",
  "#a3adb3", // 2：補足の文字
  "#7a868e",
  "#46535e", // 4：入力欄の枠
  "#34404a", // 5：区切りの線
  "#222b32", // 6：入力欄（紙）
  "#1b2228", // 7：背景（まな板）
  "#161c21",
  "#101519",
];

// 若菜（わかな）：成功の通知。6番が #4E8A3E、4番がダークモードの #7FBF6A（画面設計書 3.3）
const green: MantineColorsTuple = [
  "#f0f7ed",
  "#e0eedb",
  "#c2dcb8",
  "#a0cb90",
  "#7fbf6a",
  "#63a150",
  "#4e8a3e",
  "#427535",
  "#37622c",
  "#2c4f23",
];

// 赤：危険な操作・エラー。6番が #C4392D、4番がダークモードの #F07167（画面設計書 3.3）
const red: MantineColorsTuple = [
  "#fdf0ee",
  "#fae0dd",
  "#f5c0ba",
  "#f29990",
  "#f07167",
  "#d95448",
  "#c4392d",
  "#a92f24",
  "#8d271e",
  "#722018",
];

// Mantine が自動で選ぶ番号では画面設計書 3.3 の色にならない所を、決めた色にする。
// ダークモードの赤いボタンだけは、白い文字が読めるよう濃い赤（6番）のままにする
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-error": red[6],
    "--mantine-color-red-light-color": red[6],
  },
  dark: {
    "--mantine-color-error": red[4],
    "--mantine-color-red-light-color": red[4],
    "--mantine-color-green-filled": green[4],
  },
});

export const theme = createTheme({
  primaryColor: "mikan",
  primaryShade: { light: 6, dark: 6 },
  colors: { mikan, green, red, dark },
  // 文字の色は藍墨（あいずみ）。蜜柑のボタンの上の文字も、自動でこの色になる
  black: "#25323c",
  autoContrast: true,
  fontFamily:
    "var(--font-body), 'Hiragino Sans', 'Yu Gothic UI', Meiryo, sans-serif",
  headings: {
    fontFamily: "var(--font-display), 'Hiragino Maru Gothic ProN', sans-serif",
    fontWeight: "700",
  },
  defaultRadius: "sm",
});
