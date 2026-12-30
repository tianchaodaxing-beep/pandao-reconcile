# 1.1.0

## 简体中文

- 修复带币种符号的金额被判无效：`₩1,200`、`$29.90`、`¥88.50`、`(300.25)` 均可解析；默认模式仍保持原有严格判断。
- 新增拆单按匹配值自动汇总：同一订单多行先相加再比对。
- 新增中英韩表头自动识别金额列、按差异状态筛选、一键「仅导出异常项」Excel 和对账摘要复制。
- 匹配列可逐条移除；新增 3 套跨市场预设与一步撤销；界面升级为明净白瓷旗舰风格；编辑或导入后自动隐藏「演示数据」。

## English

- Fixes amounts with currency symbols being treated as invalid: `₩1,200`, `$29.90`, `¥88.50` and `(300.25)` now parse, while the default mode keeps the original strict behaviour.
- Adds optional aggregation of split rows by match value, so several lines of one order are summed before comparison.
- Adds Chinese, English and Korean amount-header detection, status filters, one-click “Export exceptions only” and a copyable reconciliation summary.
- Match columns can be removed one by one; adds three cross-market presets with one-step undo, the bright porcelain flagship interface, and an auto-hiding “Demo data” badge.

# 1.0.5

Version 1.0.5 fixes year-end date handling. Only the shared date parser changed. The calculations in this tool are unchanged.

Starting with version 1.0.5, the tool is free for personal and non-commercial use. Commercial use requires a separate written license. Contact [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

Version 1.0.4 and earlier releases retain their original MIT license.

# 1.0.4

Add a contact email for project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

# 1.0.3

## 简体中文

补齐中文和英文说明、安装与使用方法。网页增加中英文切换，表格模板和导出标题跟随界面语言。保留已有中文入口、数据内容和原始许可证。

## English

Added Chinese and English documentation, installation and usage guides. Web pages support language switching; spreadsheet template and export headers follow the selected language. Existing Chinese entry points, user data and original license notices are retained.

Project: Spreadsheet cleanup and reconciliation.
