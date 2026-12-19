-- Starter options so onboarding has something to pick from. Users can add more skills and assets.
insert into public.needs (label) values
  ('Business partners'), ('Customers'), ('Investment'), ('Employees'),
  ('Skills'), ('Equipment'), ('Mentorship'), ('Suppliers')
on conflict do nothing;

insert into public.skills (name) values
  ('Refrigeration'), ('Air conditioning'), ('Electrical'), ('Plumbing'), ('Welding'), ('Carpentry'),
  ('Building and construction'), ('Graphic design'), ('Marketing'), ('Coding'), ('Photography'),
  ('Video editing'), ('Accounting'), ('Sales'), ('Farming'), ('Tailoring'), ('Catering'),
  ('Auto mechanics'), ('Logistics and transport'), ('Teaching and tutoring')
on conflict do nothing;

insert into public.assets (name) values
  ('Vehicle'), ('Truck'), ('Recovery machine'), ('Gauges'), ('Multimeter'), ('Hand tools'),
  ('Power tools'), ('Laptop'), ('Camera'), ('Sewing machine'), ('Generator'), ('Workshop space'),
  ('Shop or stall'), ('Land'), ('Start-up capital')
on conflict do nothing;
