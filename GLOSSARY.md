# Ahl Al-Sunnah Café

The café's public website (menu, about, contact) together with the private dashboard the café's **Owner** uses to manage the **Menu** and read **Feedback**.

## People

**Owner**:
The single person who runs the café and the only one who can sign in to the **Dashboard**. There is never more than one Owner.
_Avoid_: Admin, user, manager, account

**Owner Setup**:
The one-time act of creating the **Owner** from the website, which requires the **Setup Code** and is impossible once an **Owner** exists.
_Avoid_: Sign up, registration

**Setup Code**:
A secret known only to whoever deploys the café's site, required to perform **Owner Setup**.

**Visitor**:
Anyone using the public website without signing in, including people who leave **Feedback**.
_Avoid_: User, customer, guest

## Feedback

**Feedback**:
A message a **Visitor** sends to the café through the website, of exactly one **Feedback Type**.
_Avoid_: Review (on its own), message, submission

**Feedback Type**:
The kind of **Feedback**: **Suggestion**, **Complaint**, or **General Feedback**.

**Suggestion**:
**Feedback** proposing something the café could add or change.

**Complaint**:
**Feedback** reporting something that went wrong.

**General Feedback**:
**Feedback** giving the **Visitor**'s overall opinion of the café; it always carries a **Rating**. Labelled «رأي عام» on the website.
_Avoid_: Review, general review, تقييم عام

**Rating**:
A score from 1 to 5 stars attached to a piece of **Feedback**. Required for **General Feedback**, optional for the other types.
_Avoid_: Score, stars

**Publishing Consent**:
The **Visitor**'s explicit agreement, given when sending **Feedback**, that it may be shown on the website.

**Hidden**:
A mark the **Owner** puts on a piece of **Feedback** so it can never become a **Featured Review**.

## Featured Reviews

**Featured Review**:
A piece of **General Feedback** with **Publishing Consent**, not **Hidden**, that the website currently shows publicly, at most five at a time.
_Avoid_: Testimonial, top review, review (on its own)

**Selection Mode**:
How the **Featured Reviews** are chosen: **Automatic** or **Manual**. The **Owner** picks one mode at a time.

**Automatic**:
The **Selection Mode** in which the café's best eligible **General Feedback** becomes the **Featured Reviews**, ranked by highest **Rating**, then newest.

**Manual**:
The **Selection Mode** in which the **Owner** hand-picks up to five eligible **General Feedback** to be the **Featured Reviews**, with no automatic top-up.

## Menu

**Menu**:
Everything the café sells, organised into **Categories**.

**Category**:
A named, ordered group of **Menu Items**, shown as a tab on the website.

**Menu Item**:
A single thing the café sells, with a name, price in whole Egyptian pounds, image, and availability, belonging to exactly one **Category**. An unavailable Menu Item is still shown, marked as not available.
_Avoid_: Product (in conversation; the code currently says Product)

## Café Details

**Café Details**:
The café's public identity and contact information shown on the website: name, tagline, hero text, address, phone, WhatsApp, social links, and working hours. Edited by the **Owner**.
_Avoid_: Site config, settings

## Dashboard

**Dashboard**:
The private area of the website, in Arabic, where the **Owner** reads **Feedback**, sees its statistics, manages **Featured Reviews**, and edits the **Menu** and **Café Details**.
_Avoid_: Admin panel, back office
