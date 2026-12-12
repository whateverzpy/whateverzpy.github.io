---
title: "Markdown 功能测试"
description: "CommonMark 与 GitHub Flavored Markdown 的排版样本，涵盖块结构、行内语法及五类 GFM 扩展。"
pubDate: 2026-05-12
updatedDate: 2026-11-22
author: "Leo Zhu"
tags:
  - Astro
  - Markdown
  - Test
draft: false
language: zh-CN
translationKey: markdown-rendering-test
---

这篇文章展示 CommonMark 正文和 GitHub Flavored Markdown（GFM）扩展在本站的实际输出。[MDX 示例](/docs/test/) 展示组件写法。在项目根目录依次运行 `pnpm run build` 和 `pnpm run test:content`，可以逐例核对两套规范以及实际页面的输出。

## 标题与分隔线

下面是正文中的六级 ATX 标题。末尾的井号也可以用来结束标题。

# 一级样本 #
## 二级样本
### 三级样本
#### 四级样本
##### 五级样本
###### 六级样本

下划线式一级标题
================

下划线式二级标题
----------------

***

## 段落、换行与实体

普通软换行之后
仍然是同一个段落。行末的反斜杠或至少两个空格会产生硬换行。\
新行从这里开始。

反斜杠转义保留字面量 \*星号\* 和 \[方括号\]。字符实体 &copy;、十进制 &#38; 与十六进制 &#x4E2D; 可直接写进段落。直引号 "Astro" 和三个连字符 --- 保留原文。

## 强调、代码与优先级

*斜体*、_另一种斜体_、**粗体**、__另一种粗体__、***嵌套强调***。双反引号可以包住单反引号，例如 `` a`b ``。代码中的 `**星号**` 保持原样。

四个空格或一个制表符可形成缩进代码块。

    alpha = 1
    beta  = 2

~~~js
const literal = "**保留星号**";
~~~

````text
```js
console.log("内层围栏");
```
````

## 引用和列表

> 一段引用\
> 跨越两行。
>
> > 嵌套引用中也可写 **强调**。
>
> - 引用内的列表

3. 从第三项开始的有序列表
4. 第二个条目
   - 内层无序列表
   - 另一个紧凑条目

- 一个含多个段落的松散条目。

  同一条目的第二段。

- 下一个条目。

## 链接、图片与原生 HTML

[行内链接](https://commonmark.org "CommonMark")、[完整引用][标准]、[标准][] 和 [标准] 都指向标准文档。尖括号自动链接支持 <https://example.org/guide> 和 <reader@example.org>。

[标准]: https://spec.commonmark.org/ "CommonMark 规范"

![本地图像示例][配图]

[配图]: ./hero-test.png "引用式图片"

正文可以放入 <kbd>Enter</kbd>。下面的 HTML 块可以用键盘展开。

<details>
<summary>打开 HTML 块示例</summary>

这里仍然可以写 **Markdown 段落**。

</details>

## GFM 表格

| 语法 | 居中列 | 右对齐 |
| :--- | :---: | ----: |
| 转义管道 A\|B | **强调** | 128 |
| 空单元格 | | 4 |

## GFM 任务、删除线与扩展自动链接

- [x] 已完成任务
- [ ] 待处理任务
  - [X] 已完成子任务

~~已撤回的结论~~。

下面五个地址都是直接写在正文中的裸链接。

- 裸域名 www.example.org
- 完整网址 https://example.org/notes
- 邮箱 reader@example.org
- 邮件协议 mailto:reader@example.org
- 带资源名的 XMPP 地址 xmpp:reader@example.org/desktop

观察英文括号和句点的位置 (https://example.org/notes).

## GFM 原生 HTML 过滤

下面这段源码在输出中显示为文字，页面上不会出现输入框。

<textarea>过滤样本</textarea>

## 站点扩展

脚注可以包含返回链接。[^note] 行内公式 $E = mc^2$ 与下方块级公式在构建时生成。

[^note]: 这是一条脚注。

$$
f(x) = x^2 + 2x + 1
$$

[CommonMark 规范](https://spec.commonmark.org/) · [GFM 规范](https://github.github.com/gfm/)
