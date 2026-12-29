---
name: QingLan 官网
description: 通过可操作的菜单栏对比，展示 QingLan 如何为 Mac 留出空间。
colors:
  ink: "#08132d"
  muted: "#445270"
  blue: "#0666f5"
  link: "#0055cb"
  rule: "#d9e3f0"
  panel: "#f1f7ff"
  white: "#ffffff"
  sky: "#acd5ff"
  mint: "#aaffeb"
typography:
  display:
    fontSize: "clamp(40px, 4.17vw, 64px)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: ".012em"
  headline:
    fontSize: "clamp(32px, 3.1vw, 48px)"
    lineHeight: 1.2
    letterSpacing: "-.022em"
  body:
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(16px, 1.2vw, 19px)"
    lineHeight: 1.75
  label:
    fontSize: "1rem"
    fontWeight: 600
rounded:
  app: "29%"
  pill: "100px"
  bar: "1.4em"
  dialog: "24px"
spacing:
  actions: "1.25em"
  section: "clamp(60px, 7vw, 104px)"
components:
  app-icon:
    rounded: "{rounded.app}"
    width: "12.8em"
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0 1.82em"
    height: "2.9em"
  button-secondary:
    backgroundColor: "#ffffff38"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.82em"
    height: "2.9em"
  menu-bar:
    rounded: "{rounded.bar}"
    height: "3.78em"
    padding: "0 1.9em"
  text-link:
    typography: "{typography.label}"
    textColor: "{colors.link}"
  faq:
    padding: "1.3em 0"
    textColor: "{colors.ink}"
---

# Design System: QingLan 官网

## Overview

**Creative North Star: "给 Mac 菜单栏留点空白"**

QingLan 的公开官网默认使用简体中文，可切换至英文。首屏把同一条 Mac 菜单栏上下排列。访客点一下蓝色双箭头，就能看到应用图标占用了多少空间。

**Key Characteristics:**

- 白色应用图标承托薄荷绿与钴蓝双箭头。
- 浅蓝和薄荷绿从两侧淡入，中央留给深色标题。
- 两条半透明菜单栏之间，点线从应用图标汇向折叠按钮。

## Colors

标题与导航用深海军蓝（`ink`），说明用灰蓝（`muted`）。下载按钮、可操作的双箭头和功能图标用亮蓝（`blue`），文字链接用更深的蓝色（`link`）。浅色背景延续标志的蓝绿配色。

## Typography

中英文共用系统字体，主标题字重为 700，无描边。桌面中文主标题尽量保持一行，英文略收紧字距（−0.018em）。窄屏按语义分行。宽度不超过 760px 时，主标题字号为 `clamp(32px, 7.7vw, 42px)`。宽度不超过 480px 时，主标题改用 `clamp(32px, 9.24vw, 36px)`。

桌面导航使用 `clamp(15px, 1.11vw, 16px)`，首屏副标题字号为 `clamp(18px, 1.39vw, 21px)`，主次按钮字号为 `clamp(17px, 1.25vw, 19px)`。教程用短动词句，按键名和分区名沿用应用原文。

## Layout

页首与首屏最宽 1600px，两侧各留 4.1%。横版标志靠左，导航、语言和下载靠右。应用图标、标题、说明和两个操作居中，菜单栏横跨下方。

正文宽 `min(86%, 1160px)`。功能分三列，下方的常见问题按 1∶2 分栏。宽度不超过 760px 时改为单列，导航收进菜单。双栏对比仍上下排列，省去访达文字、星期和前三个应用图标。

## Elevation & Depth

应用图标用内高光和蓝灰投影表现厚度。菜单栏以半透明白色叠加背景模糊（18px），下沿留软阴影。正文用留白和细分隔线分组。

## Shapes

应用图标为圆角正方形，主次操作为等高胶囊。菜单栏圆角随栏高缩放。教程弹窗的圆角是内部图片圆角的两倍。

## Components

- **品牌**　页首使用 `portal/QingLan-horizontal-color.svg`，应用图标和下载区使用 `portal/QingLan-mark-color.svg`。移动端应用图标宽 100–128px。
- **操作**　「下载 QingLan」跳至下载区，悬停时底色加深。「观看演示」用描边和播放图标，打开当前语言的教程。键盘焦点显示 3px 蓝色轮廓，外移 4px。
- **菜单栏对比**　上栏固定展示整理前的状态。下栏默认收起，双箭头点击区域至少 44×44px。展开时图标出现、箭头反向、点线淡出。按钮同步更新可读名称与 `aria-expanded`，减少动态效果时直接切换状态。
- **分区说明**　在菜单栏对比与功能介绍之间常设 A–F 示意图。上图始终展示三个分区，下方预览可切换「折叠」「展开」「显示全部」。点按双箭头可展开或折叠，按住 ⌥ 点按可在显示全部与普通展开之间切换。切换语言时保留预览状态，首页对比图独立操作。
- **问答与下载**　问题展开时标题变蓝，箭头朝上。下载区按芯片列出公开安装包。空列表显示「暂无公开安装包」，读取失败时引导访客查看「所有版本」。

## Do's and Don'ts

### Do:

- **Do** 保持两栏中的系统图标可见，让留白变化一目了然。
- **Do** 切换语言后同步更新按钮名称、说明和教程。

### Don't:

- **Don't** 用风景照片、壁纸或插画填满背景。
- **Don't** 用截图代替可操作的双箭头、语言选择器或下载按钮。
