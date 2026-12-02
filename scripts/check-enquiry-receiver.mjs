import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let sheetCalls=0;
const context=vm.createContext({console:{error(){}},ContentService:{MimeType:{JSON:'json'},createTextOutput(value){return{setMimeType(){return JSON.parse(value);}};}},SpreadsheetApp:{openById(){sheetCalls++;throw new Error('Unexpected storage access');}},Utilities:{base64Decode(value){return [...Buffer.from(value,'base64')];},newBlob(bytes,type,name){return{bytes,type,name};}},LockService:{getScriptLock(){return{waitLock(){},hasLock(){return true;},releaseLock(){}};}}});
vm.runInContext(fs.readFileSync('integrations/google-apps-script/Code.gs','utf8'),context);
for(const value of ['=SUM(1,2)','+919176642399',' @test','-123'])assert.equal(context.text(value),"'"+value);
assert.equal(context.text('TEST'), 'TEST');
assert.throws(()=>context.attachmentsFor({photos:[{name:'bad.png',type:'image/png',data:Buffer.from('not a photo').toString('base64')}]}));
const png=fs.readFileSync('public/brand/favicon.png');
const attachment=context.attachmentsFor({photos:[{name:'setup\nphoto.png',type:'image/png',data:png.toString('base64')} ]})[0];
assert.equal(attachment.name,'setup_photo.png');assert.equal(attachment.bytes.length,png.length);
const base={submission_id:'00000000-0000-4000-8000-000000000000',kind:'contact',language:'en',name:'TEST',phone:'0000000000',consent:'true',page_url:'https://rvprefinery.com/en/contact'};
for(const bad of [{...base,consent:'false'},{...base,phone:'invalid'},{...base,quantity:'-1'},{...base,email:'bad@example\r\nBCC:evil'},{...base,website:'bot'},{...base,page_url:'https://other.example/contact'},{...base,photos:[{type:'image/png',data:'not-base64'}]}]){
 const body=JSON.stringify({form_data:bad});assert.equal(context.doPost({postData:{contents:body,length:body.length}}).success,false);
}
assert.equal(sheetCalls,0);
console.log('PASS: literal spreadsheet text; phone preservation; attachment validation and filenames; consent, email, quantity, honeypot, source and phone validation.');
