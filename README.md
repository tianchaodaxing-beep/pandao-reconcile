# 表格清洗与对账工具

简体中文 · [English](README.en.md)

清洗重复行，匹配两份表格并导出差异。

浏览器本机运行，无需注册，也无需配置付费接口。演示资料均为虚构示例。

[在线使用](https://tianchaodaxing-beep.github.io/pandao-reconcile/) · [下载版本](https://github.com/tianchaodaxing-beep/pandao-reconcile/releases/latest) · [全部工具](https://github.com/tianchaodaxing-beep/pandao-open-tools)

![界面预览](docs/preview.png)


## 1.1.0 更新

- 修复带币种符号的金额被判无效：`₩1,200`、`$29.90`、`¥88.50`、`(300.25)` 均可解析；默认模式仍保持原有严格判断。
- 新增拆单按匹配值自动汇总：同一订单多行先相加再比对。
- 新增中英韩表头自动识别金额列、按差异状态筛选、一键「仅导出异常项」Excel 和对账摘要复制。
- 匹配列可逐条移除；新增 3 套跨市场预设与一步撤销；界面升级为明净白瓷旗舰风格；编辑或导入后自动隐藏「演示数据」。

## 开始使用

从版本页面下载工具压缩包，解压后双击 `index.html`。Windows 也可以双击 `启动工具.cmd`。需要保留整个目录，不能只复制HTML文件。

1. 导入左表和右表，第一行为非空且不重复的列名。
2. 选择对应的匹配列，可以增加多列联合匹配。
3. 选择金额列及允许差额，开始对账并导出全部结果。
4. 单表清洗支持修剪字符串空格、统一全角字符与移除完全重复行。

## 文件与数据

表格支持 `.xlsx`、`.xls`、`.csv`、`.tsv`；只读取第一个工作表。单表最多20,000行、10 MB。文字文件的支持范围以工具说明为准。

输入资料在浏览器本机处理，不会通过本工具上传到服务器；点击外部反馈链接时会打开GitHub。导出文件由使用者保管。当前版本不自动保存输入，关闭前请导出需要的结果。

## 使用范围

重复匹配值单独列出，不自动配对或合并金额。空匹配值和无效金额会列为需要查看的结果。页面显示前500组，导出保留全部组。

## 开发与许可

使用 Node.js 20 或更新版本运行 `npm test`。运行网页无需安装Node.js或其他依赖。

1.0.5 修复了跨年日期识别问题。从这个版本起，个人与非商用免费，商用须联系 [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com) 单独取得书面授权。详见 [许可全文](LICENSE)。

1.0.4 及以前的版本仍按发布时的 MIT 协议使用。第三方表格库的许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

## 反馈与定制需求

请通过[项目问题区](https://github.com/tianchaodaxing-beep/pandao-reconcile/issues)描述使用场景、遇到的问题或希望增加的功能。公开反馈请使用演示资料，避免提交客户资料和账号凭据。

## 界面语言

保留中文使用方式，英文说明见 README.en.md。有网页的工具可点击页面上的 English 切换语言，点击“中文”返回。语言切换不会改写已有输入。

## Contact

Project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com)
