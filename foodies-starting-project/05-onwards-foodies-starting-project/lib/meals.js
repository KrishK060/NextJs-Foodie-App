import fs from "node:fs";
import slugify from "slugify";
import xss from "xss";
import sql from "better-sqlite3";
const db = sql("meals.db");
export async function getMeals() {
  // throw new Error('Loading meals failed');
  return db.prepare("SELECT * FROM meals").all();
}

export function getMeal(slug) {
  return db.prepare("SELECT * FROM meals WHERE slug=?").get(slug);
}


export async function saveMeal(meal) {
  meal.slug = slugify(meal.title, { lower: true });
  meal.instructions = xss(meal.instructions);

  if (!meal.image) {
    throw new Error("No image path provided");
  }

  db.prepare(
    `INSERT INTO meals (title, summary, instructions, creator, creator_email, image, slug)
     VALUES (@title, @summary, @instructions, @creator, @creator_email, @image, @slug)`
  ).run(meal);
}























  













 











