import test from 'node:test'
import assert from 'node:assert/strict'
import {collect} from '../gemini-extension/collect.js'
import {parseGeminiExport} from '../src/vendor/adapters/gemini/adapter.ts'

const controls={progress(){},stopped:()=>false}
const chat=id=>({
 externalId:id,title:'测试 '+id,createdAt:1750000000000,updatedAt:1750000010000,
 messages:[{role:'user',content:'问题'},{role:'assistant',content:'回答',model:'gemini'}]
})

test('Gemini plugin batches round-trip through the importer with stable IDs and roles',async()=>{
 const result=await collect(async({state,push,report})=>{
  const last=!!state.pending
  await report({detected:2,processed:last?2:1})
  await push('gemini-web','gemini',last?[chat('one'),chat('two')]:[chat('one')])
  return {state:{pending:true},hasMore:!last}
 },controls)
 assert.equal(result.error,null)
 assert.equal(result.processed,2)
 const data=JSON.parse(JSON.stringify({conversations:result.conversations}))
 const parsed=parseGeminiExport(data)
 assert.deepEqual(parsed.map(c=>c.externalId),['one','two'])
 assert.equal(parsed[0].updatedAt,chat('one').updatedAt)
 assert.deepEqual(parsed[0].messages.map(m=>[m.role,m.content]),[['user','问题'],['assistant','回答']])
})

test('Gemini partial export keeps completed batches and omits raw errors',async()=>{
 const result=await collect(async({push,report})=>{
  await report({detected:3,processed:1})
  await push('gemini-web','gemini',[chat('one')])
  throw new Error('private response')
 },controls)
 assert.equal(result.error,'read')
 assert.equal(result.conversations.length,1)
 assert.equal(result.detected,3)
 assert.ok(!JSON.stringify(result).includes('private response'))
})
