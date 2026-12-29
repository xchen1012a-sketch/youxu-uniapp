import assert from 'node:assert/strict'
import test from 'node:test'
import { sanitizeRichText } from '../src/utils/rich-text.ts'

test('富文本保留基本排版、正文和图片，空值不报错', () => {
  assert.equal(sanitizeRichText(), '')
  assert.equal(sanitizeRichText('<p>甲<br><strong>乙</strong> &amp; 丙</p>'), '<p>甲<br><strong>乙</strong> &amp; 丙</p>')
  assert.match(sanitizeRichText('<img src="https://example.org/a.png">'), /src="https:\/\/example.org\/a.png"/)
  assert.equal(sanitizeRichText('1 < 2'), '1 &lt; 2')
})

test('公告与邮件统一移除嵌入内容、可执行属性、危险协议及未知标签', () => {
  const source = '<style>hidden</style><p class="other" style="color:red" onclick="noop()">正文</p><iframe src="/x"></iframe><a href="javascript:void(0)">链接</a>'
  assert.equal(sanitizeRichText(source), '<p>正文</p>链接')
  assert.equal(sanitizeRichText('<script>hidden</script><img src="data:text/plain,test"><img src="//example.org/a.png">'), '')
  assert.equal(sanitizeRichText('<img src="javascript&colon;void(0)">'), '')
  assert.doesNotMatch(sanitizeRichText('<p title="oops'), /</)
})
