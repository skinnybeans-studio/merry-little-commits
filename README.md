# Merry Little Commits

Small steps into code. A gift to yourself.

**在线体验：[Merry Little Commits](https://skinnybeans-studio.github.io/merry-little-commits/?view=start#overview)**

直接打开即可学习，无需下载。

一个为设计师和编程初学者准备的互动学习网站。完成八节课与 quick check，让散落的树枝逐片组成圣诞树；最后点亮装饰、迎来飘雪，并下载课程 Markdown。

## 下载与运行

1. 点击 **Code → Download ZIP**，解压。
2. 安装 Node.js，在项目文件夹运行 `npm start`，无需安装依赖。
3. 打开 http://127.0.0.1:4173/?view=start#overview

请通过本地服务器打开，不要直接双击 HTML。

## 展示入口

- 初始状态：`/?view=start#overview`
- 差最后一片：`/?view=almost#overview`
- 已完成：`/?view=finished#overview`

学习进度保存在各自浏览器里。项目不包含作者的个人学习记录或账号凭据。

## 三个学习主题

- Understand the system：理解网页如何工作、认识项目与现代前端工程。
- Work with the code：理解 TSX、React 状态和数据流，定位代码行为。
- Ship with a team：Git 协作与从合并到上线。

八节课均附播客音频、学习内容、进一步解释和练习。完整下载约 100 MB。

## 文件与部署

`dist/` 是完整静态网站，包含音频和已构建的练习项目。将 **dist 文件夹内的内容** 上传至静态网站托管服务即可。

主网站源码直接位于 `dist/`，无需构建。`practice-source/` 是练习项目源码；修改时在其中运行 `npm install` 和 `npm run build`。

## 字体与使用

Cormorant 字体许可见 `dist/Cormorant-OFL.txt`。其他内容暂未授予额外开源许可；此公开仓库用于浏览、下载与学习参考。
