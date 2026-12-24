alter table settings alter column invoice_from_email set default 'noreply@profieldbranding.co.za';

update settings
set invoice_from_email = 'noreply@profieldbranding.co.za'
where id = 1
  and invoice_from_email in ('', 'riba.josias@gmail.com');
