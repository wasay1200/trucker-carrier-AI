insert into public.carrier_tasks (
  client_id,
  carrier_account_id,
  carrier_load_id,
  carrier_document_id,
  task_type,
  priority,
  status,
  badge_label,
  title,
  detail,
  action_label,
  due_at,
  metadata
)
select
  account.client_id,
  document.carrier_account_id,
  document.carrier_load_id,
  document.id,
  'document',
  case
    when document.status = 'missing' then 'critical'
    when document.status = 'requested' then 'high'
    else 'medium'
  end,
  'open',
  case
    when document.status = 'missing' then 'Urgent Risk'
    when document.status = 'requested' then 'Action Required'
    else 'Operational Review'
  end,
  case
    when document.document_type = 'delivery appointment note' then 'Secure Delivery Appointment Note'
    when document.document_type = 'rate confirmation' then 'Confirm Rate Packet'
    else 'Resolve ' || initcap(document.document_type)
  end,
  case
    when document.status = 'missing' then
      initcap(document.document_type) || ' is missing for load ' ||
      coalesce(load.external_load_id, 'without external reference') ||
      '. Upload it so the load can keep moving without manual follow-up.'
    when document.status = 'requested' then
      initcap(document.document_type) || ' has been requested for load ' ||
      coalesce(load.external_load_id, 'without external reference') ||
      '. Confirm receipt and attach the live file to clear the packet.'
    else
      initcap(document.document_type) || ' needs operator review.'
  end,
  case
    when document.status = 'missing' then 'Upload Document'
    else 'Resolve Document'
  end,
  load.pickup_at,
  jsonb_build_object(
    'source', 'backfill_live_tables',
    'source_table', 'carrier_documents',
    'document_status', document.status
  )
from public.carrier_documents as document
join public.carrier_accounts as account
  on account.id = document.carrier_account_id
left join public.carrier_loads as load
  on load.id = document.carrier_load_id
where document.status in ('missing', 'requested')
  and not exists (
    select 1
    from public.carrier_tasks as existing
    where existing.carrier_document_id = document.id
      and existing.status not in ('done', 'dismissed')
  );

insert into public.carrier_tasks (
  client_id,
  carrier_account_id,
  carrier_load_id,
  carrier_rate_quote_id,
  task_type,
  priority,
  status,
  badge_label,
  title,
  detail,
  action_label,
  due_at,
  metadata
)
select
  account.client_id,
  quote.carrier_account_id,
  quote.carrier_load_id,
  quote.id,
  'rate',
  case
    when quote.quote_status = 'pending_docs' then 'high'
    when quote.quote_status = 'countered' then 'high'
    else 'medium'
  end,
  'open',
  case
    when quote.quote_status = 'pending_docs' then 'Action Required'
    else 'Operational Review'
  end,
  case
    when quote.quote_status = 'pending_docs' then 'Clear Quote Document Hold'
    when quote.quote_status = 'countered' then 'Review Countered Rate'
    else 'Review Proposed Quote'
  end,
  case
    when quote.quote_status = 'pending_docs' then
      'Quote for load ' || coalesce(load.external_load_id, 'without external reference') ||
      ' is waiting on carrier paperwork before it can advance.'
    when quote.quote_status = 'countered' then
      'A counter rate is live for load ' || coalesce(load.external_load_id, 'without external reference') ||
      '. Review the spread and update the carrier response.'
    else
      'A proposed rate is live for load ' || coalesce(load.external_load_id, 'without external reference') ||
      '. Review spread against the current floor and target.'
  end,
  case
    when quote.quote_status = 'countered' then 'Review Counter'
    else 'Review Rate'
  end,
  load.pickup_at,
  jsonb_build_object(
    'source', 'backfill_live_tables',
    'source_table', 'carrier_rate_quotes',
    'quote_status', quote.quote_status
  )
from public.carrier_rate_quotes as quote
join public.carrier_accounts as account
  on account.id = quote.carrier_account_id
left join public.carrier_loads as load
  on load.id = quote.carrier_load_id
where quote.quote_status in ('pending_docs', 'countered', 'proposed')
  and not exists (
    select 1
    from public.carrier_tasks as existing
    where existing.carrier_rate_quote_id = quote.id
      and existing.status not in ('done', 'dismissed')
  );
