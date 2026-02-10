
import React from 'react';
import { HACCPTask, PrepTask, PrepStatus, Appliance } from './types';

export const INITIAL_HACCP_TASKS: HACCPTask[] = [
  // Quotidien - Relevés et Contrôles
  { id: 'h1', title: 'Relevé T° Frigos Matin', category: 'Temperature', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h2', title: 'Relevé T° Frigos Soir', category: 'Temperature', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h4', title: 'Contrôle DLC Produits', category: 'Storage', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h6', title: 'Réception Marchandise T°', category: 'Delivery', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  
  // Quotidien - Nettoyage
  { id: 'h-n1', title: 'Nettoyer et désinfecter les plans de travail', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n2', title: 'Nettoyer les sols (balayage + lavage)', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n3', title: 'Nettoyer les plaques de cuisson, grills, friteuses', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n4', title: 'Vider, nettoyer et désinfecter les poubelles', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n5', title: 'Nettoyer les poignées, interrupteurs, poignées de frigos', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n6', title: 'Vérification fermeture frigos et matériel de cuisson éteint', category: 'Other', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-n7', title: 'Balayer et laver le sol', category: 'Cleaning', frequency: 'Quotidien', isDone: false, weekNumber: 0, year: 2024 },

  // Hebdomadaire
  { id: 'h7', title: 'Dégivrage complet des frigos', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w1', title: 'Nettoyer les hottes (extérieur + filtres)', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w2', title: 'Nettoyage complet friteuse', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w3', title: 'Dégraisser les murs, plinthes, crédences', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w4', title: 'Nettoyer les frigos (joints, clayettes, bacs)', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w5', title: 'Laver les poubelles en profondeur', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w6', title: 'Nettoyer les étagères de rangement / placards', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w7', title: 'Contrôle des dates DLC des produits et rotation du stock', category: 'Storage', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-w8', title: 'Nettoyer les fours (intérieur complet)', category: 'Cleaning', frequency: 'Hebdomadaire', isDone: false, weekNumber: 0, year: 2024 },
  
  // Mensuel
  { id: 'h8', title: 'Nettoyage approfondi des hottes', category: 'Cleaning', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m1', title: 'Détartrage des appareils (lave-vaisselle, etc.)', category: 'Cleaning', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m2', title: 'Nettoyage sous & derrière matériel', category: 'Cleaning', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m3', title: 'MAJ HACCP', category: 'Other', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m4', title: 'Rangement de la zone de stockage', category: 'Storage', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m5', title: 'Vérification et matériel', category: 'Other', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m6', title: 'Nettoyage des siphons, bondes et canalisations', category: 'Cleaning', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
  { id: 'h-m7', title: 'Vérification des dispositifs de lutte contre les nuisibles', category: 'Other', frequency: 'Mensuel', isDone: false, weekNumber: 0, year: 2024 },
];

export const INITIAL_PREP_TASKS: PrepTask[] = [
  // Alimentaire
  { id: 'p9', title: 'Sortir pain burger', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p10', title: 'Sortir steak haché', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p11', title: 'Préparer tomates', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p12', title: 'Préparer oignons', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p13', title: 'Préparer sauce burger', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p14', title: 'Préparer Mayonnaise au thym', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p16', title: 'Préparation de frites', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p22', title: 'Pâte à crêpes', category: 'Alimentaire', status: PrepStatus.MASTER },
  { id: 'p23', title: 'Pâte à gaufres', category: 'Alimentaire', status: PrepStatus.MASTER },
  
  // Annexes
  { id: 'p1', title: 'Vérifier et noter températures frigos/congélateurs', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p2', title: 'Vérifier stocks critiques (pain frites viandes)', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p3', title: 'Vérifier stock emballages', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p4', title: 'Gestion des stocks complète', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p5', title: 'Photos des origines produits & transmission Whatsapp', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p6', title: 'Rangement de la nouvelle marchandise', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p7', title: 'Vérification des DLC et rangement FIFO', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p8', title: 'Étiquetage des nouveaux articles', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p15', title: 'Remplir bidon d’huile de cuisson', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p17', title: 'Vérifier niveau d’huile friteuse', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p18', title: 'Nettoyer friteuse', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p19', title: 'Changer huile friteuse', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p20', title: 'Prendre torchon propre', category: 'Annexes', status: PrepStatus.MASTER },
  { id: 'p21', title: 'Prendre éponge neuve', category: 'Annexes', status: PrepStatus.MASTER },
];

export const INITIAL_APPLIANCES: Appliance[] = [
  { id: 'a1', name: 'Frigo Positif 1', type: 'Fridge', targetTempMin: 0, targetTempMax: 4 },
  { id: 'a2', name: 'Frigo Positif 2', type: 'Fridge', targetTempMin: 0, targetTempMax: 4 },
  { id: 'a3', name: 'Congélateur 1', type: 'Freezer', targetTempMin: -24, targetTempMax: -18 },
  { id: 'a4', name: 'Cave à Vins', type: 'Cellar', targetTempMin: 12, targetTempMax: 16 },
];

export const CATEGORY_COLORS = {
  Cleaning: 'bg-blue-100 text-blue-700',
  Temperature: 'bg-orange-100 text-orange-700',
  Delivery: 'bg-purple-100 text-purple-700',
  Storage: 'bg-green-100 text-green-700',
  Other: 'bg-slate-100 text-slate-700',
  Alimentaire: 'bg-emerald-100 text-emerald-700',
  Annexes: 'bg-amber-100 text-amber-700',
};
