'use server';

import { saveMeal } from "./meals";
import { redirect } from "next/navigation";
import fs from "fs";
import path from "path";
import Error from "@/app/meals/share/error";
import { revalidatePath } from "next/cache";

function isInvalidText(text){
  return !text || text.trim() === ''
}

export async function shareMeal(prevState,formData) {
  try {
    console.log("FormData keys:");
    for (const key of formData.keys()) {
      const value = formData.get(key);
      if (value instanceof File) {
        console.log(`${key}: File{name: ${value.name}, size: ${value.size}, type: ${value.type}}`);
      } else {
        console.log(`${key}:`, value);
      }
    }

    const file = formData.get("image");
    if (!file) {
      throw new Error("No file received from the form!");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "images");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `${Date.now()}-${file.name}`;
    const imagePath = `/images/${fileName}`;
    await fs.promises.writeFile(path.join(uploadDir, fileName), buffer);

    const meal = {
      title: formData.get("title"),
      summary: formData.get("summary"),
      instructions: formData.get("instructions"),
      image: imagePath,
      creator: formData.get("name"),
      creator_email: formData.get("email"),
    };

    if(
      isInvalidText(meal.title) ||
      isInvalidText(meal.summary) ||
      isInvalidText(meal.instructions) ||
      isInvalidText(meal.creator) ||
      isInvalidText(meal.creator_email) ||
      !meal.creator_email.includes('@') ||
      !meal.image || meal.image.size === 0
    ){
      return{
        message:'invalid input'
      }
    }

    await saveMeal(meal);
    revalidatePath('/meals')
    redirect("/meals");
  } catch (err) {
    console.error(" shareMeal failed:", err); 
    throw err; 
  }
  }
