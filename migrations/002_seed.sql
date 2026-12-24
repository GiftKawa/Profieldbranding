insert into settings (
  id, business_name, tagline, about, difference, phone, phone_alt, whatsapp, email,
  address, directions, map_lat, map_lng, hours, quotation_terms
) values (
  1,
  'Profield Company Branding',
  'Your Brand. Our Passion.',
  'Profield Company Branding is a South African branding, signage and printing company providing professional visual branding solutions to businesses, mining companies, corporate organisations, government institutions and individuals. Our objective is to help clients build strong, recognisable brand identities through quality workmanship, creative designs and professional installations.',
  'Customised branding solutions; high-quality materials and workmanship; competitive pricing; corporate, commercial and industrial branding; comprehensive service from design to production and installation; commitment to customer satisfaction.',
  '079 889 6095',
  '013 170 5199',
  '27798896095',
  '',
  'Shop No. 6, JPI Business Park, Jane Furse Main Road, Jane Furse, 1085',
  'Find Shop No. 6 inside JPI Business Park on Jane Furse Main Road, also listed as Mashadi Road. Call or WhatsApp 079 889 6095 when you arrive.',
  -24.7584991,
  29.8534889,
  E'Monday to Friday: 08:00–17:00\nSaturday: By appointment\nSunday and public holidays: Closed',
  'Quotations are valid for 14 days. A 70% deposit is required before production commences. The remaining 30% is payable before collection, delivery or installation, unless otherwise agreed in writing. Production commences upon receipt of the deposit and approval of artwork. Delivery and installation charges are quoted separately where applicable. Custom-made and personalised products cannot be returned for a change of mind, subject to applicable consumer protection laws. Additional artwork changes may attract additional charges. Corporate clients with approved credit facilities may qualify for alternative payment arrangements. This quotation is based on the options selected. Prices are in South African rand. A quotation does not reserve production time until Profield Company Branding confirms the order.'
) on conflict (id) do nothing;

insert into categories (slug, name, summary, image_path, sort_order, published) values
  ('graphic-design', 'Graphic Design', 'Logos, layouts and artwork prepared for print.', '/images/cat-graphic-design.jpg', 1, true),
  ('signboards', 'Signboards', 'Shop signs and boards made for the street.', '/images/cat-signboards.jpg', 2, true),
  ('correx-boards', 'Correx Boards', 'Printed correx boards for events, sales and directions.', '/images/cat-correx.jpg', 3, true),
  ('banners', 'Banners', 'PVC banners for shops, events and campaigns.', '/images/cat-banners.jpg', 4, true),
  ('typing', 'Typing', 'Document typing and office printouts.', '/images/cat-typing.jpg', 5, true),
  ('printing', 'Printing', 'Everyday colour and document printing.', '/images/cat-printing.jpg', 6, true),
  ('business-cards', 'Business Cards', 'Cards that carry your name and contact details.', '/images/cat-business-cards.jpg', 7, true),
  ('flyers', 'Flyers', 'Handouts for promotions, events and launches.', '/images/cat-flyers.jpg', 8, true),
  ('stickers', 'Stickers & PVC', 'Stickers, magnetic signs and PVC print.', '/images/cat-stickers.jpg', 9, true)
on conflict (slug) do nothing;

insert into services (category_id, slug, name, description, image_path, quote_mode, base_price, published, sort_order)
select c.id, v.slug, v.name, v.description, v.image_path, v.quote_mode, v.base_price, true, v.sort_order
from (values
  ('graphic-design', 'logo-and-artwork', 'Logo and artwork', 'Design for a logo, flyer, banner or sign. Share the brief and Profield will quote the artwork before print.', '/images/cat-graphic-design.jpg', 'enquiry', 0, 1),
  ('signboards', 'shop-signboard', 'Shop signboard', 'A made-to-measure sign for a shopfront or premises. The standard board size advertised by Profield is 2450 × 1225 mm. Size, finish and fitting are confirmed on enquiry.', '/images/portfolio-shopfront.jpg', 'enquiry', 0, 1),
  ('correx-boards', 'a1-sticker-correx', 'A1 sticker on correx', 'An A1 print mounted on correx, as advertised from R150. Design is optional and priced separately.', '/images/cat-correx.jpg', 'instant', 0, 1),
  ('banners', 'pvc-banner', 'PVC banner', 'A printed PVC banner for an event, shop or campaign. Size and finishing are confirmed after Profield reviews the brief.', '/images/cat-banners.jpg', 'enquiry', 0, 1),
  ('typing', 'document-typing', 'Document typing', 'Typing of letters, CVs and other documents, with a printed copy. Send the brief and Profield will quote the job.', '/images/cat-typing.jpg', 'enquiry', 0, 1),
  ('printing', 'colour-printing', 'Colour printing', 'Colour copies and short-run print. Tell Profield the page count, size and finish for a quotation.', '/images/cat-printing.jpg', 'enquiry', 0, 1),
  ('business-cards', 'business-card-print', 'Business cards', 'Printed business cards for a person or a team. Quantity, stock and finish are confirmed on enquiry.', '/images/cat-business-cards.jpg', 'enquiry', 0, 1),
  ('flyers', 'a5-flyers', 'A5 flyers', 'A pack of 100 A5 flyers, advertised at R370. Other quantities are quoted on enquiry.', '/images/cat-flyers.jpg', 'instant', 0, 1),
  ('stickers', 'a3-magnetic-stickers', 'A3 magnetic stickers', 'A set of A3 magnetic stickers, advertised at R380 excluding design.', '/images/portfolio-vehicle.jpg', 'instant', 0, 1),
  ('stickers', 'pocket-merchandise-print', 'Pocket-size merchandise print', 'Print on merchandise you supply, advertised from R35 for a pocket-size print.', '/images/portfolio-merchandise.jpg', 'instant', 0, 2),
  ('stickers', 'pvc-print', 'PVC print', 'PVC print finished for collection. Share the size and artwork and Profield will quote the job.', '/images/portfolio-pvc.jpg', 'enquiry', 0, 3)
) as v(category_slug, slug, name, description, image_path, quote_mode, base_price, sort_order)
join categories c on c.slug = v.category_slug
where not exists (select 1 from services s where s.slug = v.slug);

insert into service_questions (service_id, prompt, help_text, sort_order)
select s.id, v.prompt, v.help_text, v.sort_order
from (values
  ('a1-sticker-correx', 'Quantity', 'Each board is priced from the advertised A1 rate.', 1),
  ('a1-sticker-correx', 'Design', 'Artwork design is separate from the print price.', 2),
  ('a5-flyers', 'Pack', 'The advertised pack is 100 A5 flyers.', 1),
  ('a3-magnetic-stickers', 'Sets', 'Each set is priced from the advertised A3 rate.', 1),
  ('a3-magnetic-stickers', 'Design', 'Design is excluded from the advertised set price.', 2),
  ('pocket-merchandise-print', 'Items', 'You supply the merchandise. The advertised rate is for a pocket-size print.', 1)
) as v(service_slug, prompt, help_text, sort_order)
join services s on s.slug = v.service_slug
where not exists (
  select 1 from service_questions q where q.service_id = s.id and q.prompt = v.prompt
);

insert into service_choices (question_id, label, price_delta, sort_order)
select q.id, v.label, v.price_delta, v.sort_order
from (values
  ('a1-sticker-correx', 'Quantity', '1 board', 150, 1),
  ('a1-sticker-correx', 'Quantity', '2 boards', 300, 2),
  ('a1-sticker-correx', 'Quantity', '5 boards', 750, 3),
  ('a1-sticker-correx', 'Design', 'I will supply the artwork', 0, 1),
  ('a1-sticker-correx', 'Design', 'Include design', 150, 2),
  ('a5-flyers', 'Pack', '100 A5 flyers', 370, 1),
  ('a3-magnetic-stickers', 'Sets', '1 set', 380, 1),
  ('a3-magnetic-stickers', 'Sets', '2 sets', 760, 2),
  ('a3-magnetic-stickers', 'Design', 'I will supply the artwork', 0, 1),
  ('a3-magnetic-stickers', 'Design', 'Include design', 350, 2),
  ('pocket-merchandise-print', 'Items', '1 item', 35, 1),
  ('pocket-merchandise-print', 'Items', '5 items', 175, 2),
  ('pocket-merchandise-print', 'Items', '10 items', 350, 3)
) as v(service_slug, prompt, label, price_delta, sort_order)
join services s on s.slug = v.service_slug
join service_questions q on q.service_id = s.id and q.prompt = v.prompt
where not exists (
  select 1 from service_choices c where c.question_id = q.id and c.label = v.label
);

insert into portfolio_items (category_id, title, image_path, published, sort_order)
select c.id, v.title, v.image_path, true, v.sort_order
from (values
  ('correx-boards', 'Event boards and banner', '/images/portfolio-event.jpg', 1),
  ('signboards', 'Shopfront signboard', '/images/portfolio-shopfront.jpg', 2),
  ('stickers', 'Vehicle branding', '/images/portfolio-vehicle.jpg', 3),
  ('business-cards', 'Stationery set', '/images/portfolio-stationery.jpg', 4),
  ('banners', 'PVC banner and print', '/images/portfolio-pvc.jpg', 5),
  ('printing', 'Branded merchandise', '/images/portfolio-merchandise.jpg', 6)
) as v(category_slug, title, image_path, sort_order)
join categories c on c.slug = v.category_slug
where not exists (select 1 from portfolio_items p where p.title = v.title);
