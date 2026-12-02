# Pčelinjak Ljubojević

A family apiary in Donji Brodac that sells honey, bee products and bees, online (delivered by courier, paid on delivery) and in person.

## Language

### Delivery

**Dostava**:
The courier service that carries an **Order** to the customer's address anywhere in Bosnia and Herzegovina.
_Avoid_: Shipping (in UI copy), otprema, otpremnina

**Cijena dostave**:
The amount in KM charged to the customer for **Dostava**, set by the **Težinski razred** of each **Paket** the **Order** needs.
_Avoid_: Poštarina, shipping fee, postage, delivery cost

**Težinski razred**:
One of exactly three weight bands, each with an upper weight limit and a price. A **Paket** falls into the first band whose limit it does not exceed (a limit is inclusive).
_Avoid_: Tier, band, kategorija težine

**Paket**:
One parcel of at most the top **Težinski razred**'s limit. An **Order** heavier than that is split into as many full **Paketi** as fit, plus one **Paket** for the remainder.
_Avoid_: Pošiljka, package, shipment

**Besplatna dostava**:
An optional rule that sets **Cijena dostave** to zero when the **Order**'s products subtotal reaches an amount the owner sets. It is off until the owner enters an amount.
_Avoid_: Free shipping, popust na dostavu

### Živa ponuda (matice, rojevi, društva)

**Lično preuzimanje**:
Handing a live-bee offer to the customer in person at the apiary in Donji Brodac. It is the only way **Matica**, **Roj** and **Društvo** are sold: they are never part of a **Narudžba** and never get **Dostava**.
_Avoid_: Pickup, preuzimanje putem kurira

**Matica**:
A single queen bee, sold by **Lično preuzimanje**. Its price is the **Cijena matice**.
_Avoid_: Queen

**Roj**:
A colony formed on 5 frames (3 with brood, 2 with food) with a young mated queen, sold by **Lično preuzimanje**. Its price is the **Cijena roja**.
_Avoid_: Swarm, nukleus

**Društvo**:
A developed colony on 10 or 20 LR frames. It has no fixed price; it is always **Po dogovoru**.
_Avoid_: Colony, pčelinja zajednica

**Cijena roja** / **Cijena matice**:
The price in KM the owner shows for one **Roj** or one **Matica**. The owner can change it at any time without a new release of the site.
_Avoid_: Cjenik

**Po dogovoru**:
The state of an offer with no published price: the customer must call and agree the price with the owner. It applies to **Društvo** always, and to a **Roj** or **Matica** whenever its price is not set.
_Avoid_: Na upit, cijena nije dostupna

### Kontakt

**Viber kontakt**:
A customer messaging the owner on Viber, on the owner's primary phone number. It is for questions and agreeing details only: it is never a way to place a **Narudžba**, which is made only through the order form or by phone.
_Avoid_: Viber narudžba, Viber porudžbina

## Relationships

- A **Viber kontakt** never creates a **Narudžba**.
- A **Matica**, **Roj** or **Društvo** is sold only by **Lično preuzimanje**; it is never an item in a **Narudžba**.
- A **Roj** or **Matica** with no price set is shown as **Po dogovoru**, never with a guessed or old price.

- An **Order** needs one or more **Paketi**; its **Cijena dostave** is the sum of the **Težinski razred** price of each **Paket**.
- **Cijena dostave** is saved on the **Order** when it is placed, so later price changes never alter past **Orders**.
