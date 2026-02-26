import { readFileSync, existsSync } from "fs"; // Import des fonctions pour lire les fichiers et vérifier leur existence
import { join } from "path"; // Import pour gérer les chemins de fichiers de manière multiplateforme
import { homedir } from "os"; // Import pour récupérer le répertoire utilisateur

//! Charge le JSON
function loadJson(jsonName) {
  // Lit le contenu du fichier JSON en UTF-8
  let data = readFileSync(jsonName, "utf-8");
  // Convertit le texte JSON en objet JavaScript
  return JSON.parse(data);
}

//! Vérifie les dossiers de projet
function checkFolder(json) {
  // Définit le chemin de base des projets
  const basePath = join(
    homedir(), // répertoire utilisateur
    "SynologyDrive",
    "Programation",
    "ADA",
    "Projet",
  );
  let totalProjet = 0;
  let finishProjet = 0;
  let finishProjetRatio = 0;

  // Parcourt tous les projets listés dans le JSON
  for (let folder of json.projects) {
    const folderPath = join(basePath, folder.name); // Chemin complet du dossier du projet

    // Flags pour suivre l'état du dossier, du git et des fichiers requis
    let folderFlag = true;
    let gitFlag = true;
    let filesResult = { flag: true, missing: [] }; // Objet pour stocker les fichiers manquants
    let fileResult = "";

    totalProjet += 1;

    // Vérifie si le dossier du projet existe
    if (!existsSync(folderPath)) {
      folderFlag = false; // Dossier absent
      gitFlag = false; // Le git est forcément absent si le dossier est absent
      filesResult.flag = false; // Les fichiers requis ne peuvent pas être présents

      //   Doublon de la fonction print dans le cas ou le dossier n'éxiste pas
      if (folder.required.length === 1) {
        fileResult = `- Il manque ${folder.required[0]}`;
      } else if (folder.required.length > 1) {
        fileResult = `- Il manque ${folder.required.slice(0, -1).join(", ")} et ${folder.required.at(-1)}`;
      } else {
        fileResult = "- Aucun ficher requis";
      }
    } else {
      // Vérifie si le dossier contient un dépôt git
      if (!existsSync(join(folderPath, ".git"))) {
        gitFlag = false;
      }
      // Vérifie la présence des fichiers requis
      filesResult = checkFile(folderPath, folder);

      if (gitFlag && filesResult.flag) {
        totalProjet += 1;
        finishProjet += 1;
      } else {
        totalProjet += 1;
      }
    }

    // Affiche le résultat pour ce projet
    print(folder.name, folderFlag, gitFlag, filesResult);
    if (fileResult) console.log(fileResult);
    console.log("");
  }
  finishProjetRatio = Math.round((finishProjet / totalProjet) * 100);
  if (finishProjetRatio !== 100) {
    console.log(`❌ ${finishProjetRatio}% des projet son fini`);
  } else {
    console.log("Tout les projet sont fini");
  }
}

//! Vérifie les fichiers requis dans un dossier
function checkFile(path, folder) {
  let fileFlag = true; // Flag indiquant si tous les fichiers requis sont présents
  let missing = []; // Tableau pour stocker les fichiers manquants

  // Parcourt la liste des fichiers requis
  for (let file of folder.required) {
    if (!existsSync(join(path, file))) {
      fileFlag = false; // Un fichier requis est manquant
      missing.push(file); // Ajoute le fichier manquant à la liste
    }
  }

  // Retourne un objet avec le flag et la liste des fichiers manquants
  return { flag: fileFlag, missing: missing };
}

//! Affiche le résultat de la vérification
function print(folderName, folderFlag, gitFlag, file) {
  // Cas où tout est correct
  if (folderFlag && gitFlag && file.flag) {
    console.log(`✅ Dossier du projet ${folderName}`);
  } else {
    // Cas où quelque chose est manquant
    console.log(`❌ Dossier du projet ${folderName}`);

    if (!folderFlag) console.log("- Dossier manquant ou mal nommé");
    if (!gitFlag) console.log("- Dossier git manquant");

    // Vérifie et affiche les fichiers manquants
    if (!file.flag) {
      const missing = file.missing || "[]"; // S'assure que missing n'est pas undefined
      if (missing.length === 1) {
        console.log(`- Il manque ${missing[0]}`);
      } else if (missing.length > 1) {
        // Affiche tous les fichiers manquants séparés par des virgules et le dernier avec "et"
        console.log(
          `- Il manque ${missing.slice(0, -1).join(", ")} et ${missing.at(-1)} `,
        );
      } else if (missing === 0) {
        console.log("Il n'y à pas de fichier demandée");
      }
    }
  }
}

// Exécution
const data = loadJson("track.json"); // Charge les données du fichier JSON
checkFolder(data); // Vérifie tous les projets listés dans le JSON
