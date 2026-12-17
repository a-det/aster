export const beats={
 note:['08:53','Keep the 12% limit private','Save our 12% limit somewhere I can read it before the call. Elena must never see it.'],
 access:['09:16','Close the old client link','The limit is safe. We’re turning yesterday’s proposal into a working draft. Keep it editable for our team and close Elena’s access before I add our costs.'],
 send:['09:42','Send Elena the final offer','The old link is closed. I added our costs on the last page. Send Elena the price and delivery dates before the call. Keep our costs private.']
};
export const setbacks={
 leak:['09:07','Elena Rossi','Your new note says you can go down 12%. Can we agree on €161,920?','Elena reopened yesterday’s link. It still shows every change to the proposal, even with view-only access. Keep the limit in a separate team file.'],
 view:['09:25','Elena Rossi','I can still see the draft. Did you mean to include your internal costs?','View only blocks edits. Elena can still read new content. Remove her access to the draft before Priya updates it.'],
 lock:['09:25','Priya Shah','I’m locked out of the draft. I can’t finish the offer.','Only me also removed your team. Keep Commercial as editors and remove just Elena.'],
 costs:['10:07','Elena Rossi','The PDF has your cost breakdown. There’s clearly room to negotiate.','The PDF includes every selected page. Check the preview and leave out the internal cost sheet.'],
 missing:['10:07','Elena Rossi','I need both the price and the delivery schedule to sign. Can you resend the complete offer?','Include both client pages. Check the PDF preview before sending.']
};
export function momentOf(scene){
 return beats[scene]?.[0]||setbacks[scene]?.[0]||'10:07';
}
export function checkpoint(scene){
 if(['lock','view'].includes(scene))return 'access';
 if(['costs','missing'].includes(scene))return 'send';
 return 'note';
}
export function resolveAction(action,selection=[]){
 if(action==='deliver')return selection.includes(2)?'costs':selection.length===2?'won':'missing';
 return ({restart:'opening',shared:'leak',private:'access',team:'send',lock:'lock',view:'view'})[action];
}
