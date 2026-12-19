create table accounts (
    id            uuid primary key,
    name          varchar(60)  not null,
    email         varchar(254) not null unique,
    password_hash varchar(100) not null,
    role          varchar(20)  not null,
    created_at    timestamptz  not null
);

create table toilets (
    id                      uuid primary key,
    name                    varchar(80)      not null,
    description             varchar(1000),
    address                 varchar(200),
    latitude                double precision not null check (latitude between -90 and 90),
    longitude               double precision not null check (longitude between -180 and 180),
    guarded                 boolean          not null,
    hygiene                 varchar(20)      not null,
    size                    varchar(20),
    paid                    boolean,
    fee_note                varchar(60),
    women_safe_hygiene      boolean,
    women_safe_locality     boolean,
    opening_hours           varchar(100),
    status                  varchar(20)      not null,
    rejection_reason        varchar(500),
    submitted_by            uuid             not null references accounts (id),
    submitted_at            timestamptz      not null,
    reviewed_by             uuid references accounts (id),
    reviewed_at             timestamptz,
    rating_average          double precision not null,
    rating_count            integer          not null,
    version                 bigint           not null
);

-- Nearby search narrows by status and a latitude/longitude box before measuring distance.
create index toilets_location_idx on toilets (status, latitude, longitude);
create index toilets_submitted_by_idx on toilets (submitted_by);

create table toilet_features (
    toilet_id uuid        not null references toilets (id) on delete cascade,
    feature   varchar(30) not null,
    primary key (toilet_id, feature)
);

create table photos (
    id          uuid primary key,
    uploaded_by uuid        not null references accounts (id),
    toilet_id   uuid references toilets (id) on delete set null,
    position    integer     not null,
    uploaded_at timestamptz not null
);

create index photos_toilet_idx on photos (toilet_id);

create table ratings (
    id         uuid primary key,
    toilet_id  uuid        not null references toilets (id) on delete cascade,
    account_id uuid        not null references accounts (id),
    stars      integer     not null check (stars between 1 and 5),
    comment    varchar(500),
    rated_at   timestamptz not null,
    unique (toilet_id, account_id)
);

-- Great-circle distance in kilometres (haversine formula, mean Earth radius).
create function distance_km(lat1 double precision, lon1 double precision,
                            lat2 double precision, lon2 double precision)
    returns double precision
    language sql immutable parallel safe
return 2 * 6371 * asin(least(1, sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2)
    + cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lon2 - lon1) / 2), 2)
)));
