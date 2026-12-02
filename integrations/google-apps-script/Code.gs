const SHEET_ID = 'YOUR_PRIVATE_GOOGLE_SHEET_ID';
const RECIPIENT = 'rerolrefinery@gmail.com';
const HEADERS = ['Received at (IST)','Submission ID','Form type','Language','Name','Company','Phone','Email','Interest','Product','Oil type','Quantity','Unit','Pickup location','Delivery location','Application','Message','Photo filenames','Contact consent','Page URL','Email status'];

function response(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return response({service:'RVP enquiry receiver',status:'ready'}); }
function text(value) {
  const result = String(value == null ? '' : value).slice(0,4000);
  return /^\s*[=+@-]/.test(result) ? "'" + result : result;
}
function attachmentsFor(form) {
  const photos = form.photos || [];
  if (!Array.isArray(photos) || photos.length > 3) throw new Error('Invalid photos');
  let total = 0;
  return photos.map(photo => {
    if (!photo || !['image/jpeg','image/png','image/webp'].includes(photo.type) || typeof photo.data !== 'string' || photo.data.length > 7000000 || !/^[A-Za-z0-9+/]*={0,2}$/.test(photo.data)) throw new Error('Invalid photo');
    const bytes = Utilities.base64Decode(photo.data);
    total += bytes.length;
    if (!bytes.length || bytes.length > 5*1024*1024 || total > 10*1024*1024) throw new Error('Photo too large');
    const b = index => bytes[index] & 255;
    const jpg = b(0)===255 && b(1)===216 && b(2)===255;
    const png = [137,80,78,71,13,10,26,10].every((v,i)=>b(i)===v);
    const webp = [82,73,70,70].every((v,i)=>b(i)===v) && [87,69,66,80].every((v,i)=>b(i+8)===v);
    if (!(photo.type==='image/jpeg' && jpg || photo.type==='image/png' && png || photo.type==='image/webp' && webp)) throw new Error('Invalid image');
    const name = String(photo.name || 'oil-photo').replace(/[\\/\r\n]/g,'_').slice(0,120);
    return Utilities.newBlob(bytes,photo.type,name);
  });
}
function doPost(event) {
  let lock, stored = false, sheet, rowNumber;
  try {
    if (!event || !event.postData || event.postData.length > 15000000) return response({success:false});
    const payload = JSON.parse(event.postData.contents), form = payload.form_data;
    if (!form || typeof form !== 'object' || form.website) return response({success:false});
    if (!['pickup','quote','contact'].includes(form.kind) || !['en','kn'].includes(form.language)) return response({success:false});
    if (form.consent !== 'true' || !String(form.name || '').trim() || !/^\+?[0-9 ()-]{10,24}$/.test(String(form.phone || ''))) return response({success:false});
    if (!/^[a-zA-Z0-9-]{12,80}$/.test(String(form.submission_id || ''))) return response({success:false});
    if (!/^https:\/\/rvprefinery\.com\/(en|kn)([/?#]|$)/.test(String(form.page_url || ''))) return response({success:false});
    for (const [key,value] of Object.entries(form)) {
      if (key !== 'photos' && (typeof value !== 'string' || value.length > 4000)) return response({success:false});
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return response({success:false});
    if (form.quantity && (!Number.isFinite(Number(form.quantity)) || Number(form.quantity) <= 0)) return response({success:false});
    const attachments = attachmentsFor(form);
    lock = LockService.getScriptLock(); lock.waitLock(10000);
    sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Enquiries');
    if (!sheet) throw new Error('Missing Enquiries tab');
    const headers = sheet.getRange(1,1,1,HEADERS.length).getValues()[0];
    if (HEADERS.some((header,index)=>header !== headers[index])) throw new Error('Unexpected sheet layout');
    const last = sheet.getLastRow();
    const existing = last > 1 ? sheet.getRange(2,2,last-1,1).createTextFinder(form.submission_id).matchEntireCell(true).findNext() : null;
    rowNumber = existing ? existing.getRow() : last+1;
    if (existing && sheet.getRange(rowNumber,21).getValue() === 'Sent') return response({success:true,duplicate:true});
    if (!existing) {
      if (last === sheet.getMaxRows()) sheet.insertRowAfter(last);
      const names = (form.photos || []).map(photo=>photo.name).join(', ');
      const row = [Utilities.formatDate(new Date(),'Asia/Kolkata','yyyy-MM-dd HH:mm:ss'),form.submission_id,form.kind,form.language,form.name,form.company,form.phone,form.email,form.interest,form.product,form.oil,form.quantity,form.unit,form.location,form.delivery,form.application,form.message,names,form.consent,form.page_url,'Pending'].map(text);
      sheet.getRange(rowNumber,1,1,row.length).setNumberFormat('@').setValues([row]).setWrap(true).setVerticalAlignment('top');
      SpreadsheetApp.flush();
    }
    stored = true;
    if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Email quota reached');
    const storedRow = sheet.getRange(rowNumber,1,1,21).getValues()[0];
    const body = ['RVP website enquiry', 'Reference: '+form.submission_id, '', ...HEADERS.slice(2,20).map((header,index)=>header+': '+String(storedRow[index+2] || '')), '', 'Private enquiry sheet: https://docs.google.com/spreadsheets/d/'+SHEET_ID+'/edit'].join('\n');
    const message = {to:RECIPIENT,subject:'RVP website - '+form.kind+' enquiry ['+form.submission_id.slice(0,8)+']',body,name:'RVP Website',attachments};
    if (form.email) message.replyTo = form.email;
    MailApp.sendEmail(message);
    sheet.getRange(rowNumber,21).setValue('Sent');
    SpreadsheetApp.flush();
    return response({success:true});
  } catch (error) {
    console.error('RVP enquiry delivery failed');
    return response({success:false,stored});
  } finally { if (lock && lock.hasLock()) lock.releaseLock(); }
}

