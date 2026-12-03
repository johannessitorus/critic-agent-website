-- Run after the migration in a disposable PostgreSQL database as a privileged role.
begin;
do $$
declare ref text := 'CA-ABABABABABABABABABABABAB';
declare hash text := repeat('a',64);
declare gateway text;
declare lease_text text;
declare value jsonb;
declare denied boolean;
begin
  if has_table_privilege('anon','public.orders','SELECT')
    or has_table_privilege('authenticated','public.payments','SELECT')
    or has_table_privilege('service_role','public.orders','UPDATE')
    or has_function_privilege('anon','public.phase9_overview(text,text)','EXECUTE')
    or has_function_privilege('service_role','public.phase9_operator_transition(text,text)','EXECUTE')
    or not has_function_privilege('service_role','public.phase9_create_order(text,text,text,text,integer,text,jsonb,jsonb,text)','EXECUTE')
  then raise exception 'Role grants are unsafe'; end if;
  if not public.phase9_rate('fixture-rate',1) or public.phase9_rate('fixture-rate',1) then raise exception 'Rate limit failed'; end if;

  value := public.phase9_create_order(ref,hash,repeat('b',64),repeat('c',64),10000,'single-controller',
    '{"name":"Fixture","email":"fixture@example.test","whatsapp":"628123456789"}','{"projectName":"Fixture"}','both');
  if value->>'reference' <> ref then raise exception 'Insert failed'; end if;
  value := public.phase9_create_order('CA-ACACACACACACACACACACACAC',repeat('d',64),repeat('b',64),repeat('c',64),10000,
    'single-controller','{"name":"Fixture","email":"fixture@example.test","whatsapp":"628123456789"}','{"projectName":"Fixture"}','both');
  if value->>'reference' <> ref or value->>'conflict' <> 'false' then raise exception 'Idempotency failed'; end if;
  if public.phase9_overview(ref,repeat('d',64)) is not null then raise exception 'Token bypass'; end if;
  if public.phase9_reserve_payment(ref,hash) is not null then raise exception 'Unapproved payment'; end if;
  denied := false;
  begin perform public.phase9_operator_transition(ref,'approved'); exception when raise_exception then denied := true; end;
  if not denied then raise exception 'Approval skipped review'; end if;

  perform public.phase9_operator_transition(ref,'awaiting_requirements');
  perform public.phase9_operator_transition(ref,'under_review');
  perform public.phase9_operator_transition(ref,'approved');
  denied := false;
  begin perform public.phase9_operator_transition(ref,'processing'); exception when raise_exception then denied := true; end;
  if not denied then raise exception 'Unpaid order processed'; end if;
  value := public.phase9_reserve_payment(ref,hash);
  gateway := value->>'gateway_reference';
  lease_text := value->>'lease';
  if gateway is null or lease_text is null then raise exception 'Missing checkout lease'; end if;
  if public.phase9_reserve_payment(ref,hash)->>'lease' is not null then raise exception 'Duplicate lease'; end if;
  if not public.phase9_save_token(gateway,lease_text::uuid,'fixture-token') then raise exception 'Snap token save failed'; end if;
  if public.phase9_reserve_payment(ref,hash)->>'snap_token' <> 'fixture-token' then raise exception 'Snap token not reused'; end if;
  update public.payments set snap_expires_at=now() - interval '1 minute' where gateway_reference=gateway;
  value := public.phase9_reserve_payment(ref,hash);
  if value->>'gateway_reference' <> gateway or value->>'lease' is null or value->>'snap_token' is not null
    then raise exception 'Expired Snap page should reuse the gateway reference with a fresh lease'; end if;

  if public.phase9_reconcile(gateway,'mock-tx',9999,'IDR','paid','settlement',repeat('a',64)) then raise exception 'Wrong amount accepted'; end if;
  if public.phase9_reconcile(gateway,'mock-tx',10000,'USD','paid','settlement',repeat('a',64)) then raise exception 'Wrong currency accepted'; end if;
  perform public.phase9_reconcile(gateway,'mock-tx',10000,'IDR','paid','settlement',repeat('a',64));
  perform public.phase9_reconcile(gateway,'mock-tx',10000,'IDR','paid','settlement',repeat('a',64));
  perform public.phase9_reconcile(gateway,'old-tx',10000,'IDR','pending','pending',repeat('b',64));
  if (select count(*) from public.payment_events where event_key=repeat('a',64)) <> 1 then raise exception 'Duplicate event'; end if;
  if public.phase9_overview(ref,hash)->>'payment_status' <> 'paid' then raise exception 'Late event reverted payment'; end if;
  if public.phase9_reserve_payment(ref,hash) is not null then raise exception 'Already-paid checkout'; end if;

  perform public.phase9_operator_transition(ref,'processing');
  perform public.phase9_operator_transition(ref,'quality_check');
  denied := false;
  begin perform public.phase9_operator_transition(ref,'completed'); exception when raise_exception then denied := true; end;
  if not denied then raise exception 'Completion skipped delivery'; end if;
  perform public.phase9_operator_transition(ref,'delivered');
  perform public.phase9_operator_transition(ref,'completed');
  perform public.phase9_reconcile(gateway,'mock-tx',10000,'IDR','refunded','refund',repeat('e',64));
  value := public.phase9_overview(ref,hash);
  if value->>'order_status' <> 'completed' or value->>'payment_status' <> 'refunded' then raise exception 'Completed/refunded statuses not separated'; end if;
end $$;
rollback;
