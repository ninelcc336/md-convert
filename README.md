# md-convert

将 Markdown 文件转换为 HTML 或纯文本的命令行工具。

## 安装

```bash
npm install -g ./md-convert
```

## 用法

```bash
md-convert <input> --to <html|txt> [-o output] [--css custom.css]
```

### 参数

| 参数 | 必填 | 说明 |
|---|---|---|
| `<input>` | 是 | 输入的 `.md` 文件路径 |
| `-t, --to` | 是 | 输出格式：`html` 或 `txt` |
| `-o, --output` | 否 | 输出文件路径（默认输出到 stdout） |
| `--css` | 否 | 自定义 CSS 文件路径（仅 HTML 模式） |

### 示例

```bash
# 转换为 HTML（含语法高亮）
md-convert readme.md --to html -o readme.html

# 转换为 HTML 并追加自定义样式
md-convert readme.md --to html --css custom.css -o readme.html

# 转换为纯文本
md-convert readme.md --to txt -o readme.txt

# 输出到控制台
md-convert readme.md --to txt
```

## HTML 输出

- 支持 GFM：表格、任务列表、删除线、围栏代码块
- 代码块通过 highlight.js 自动语法高亮（github 主题）
- 生成完整 HTML 文档，CSS 内联在 `<style>` 中
- 使用 `--css` 可追加自定义样式

## TXT 输出

- 去掉所有 markdown 格式标记（`**`、`_`、`~~` 等），仅保留文本
- 标题：H1/H2 使用下划线样式，H3+ 使用 `#` 前缀
- 表格：预扫描列宽后做对齐填充
- 列表：保留缩进层级关系
- 任务列表：使用 ☑/☐ 替代 `[x]`/`[ ]`
- 引用块：每行前加 2 个空格缩进
- 链接和图片：仅保留文本/alt 文本
- 代码块：保留原样，附加 `[语言]` 提示行
- HTML 标签和水平分隔线：丢弃

## Web 服务

启动本地 Web 服务，在浏览器中编辑、预览和下载：

```bash
npm start
```

打开 <http://localhost:3000>，左侧编辑 Markdown，右侧实时预览 HTML，支持下载 HTML 和 TXT 文件。

默认端口 3000，可通过 `PORT` 环境变量修改：

```bash
PORT=8080 npm start
```
