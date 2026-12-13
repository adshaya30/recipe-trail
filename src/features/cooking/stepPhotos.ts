import type { ImageSourcePropType } from 'react-native';

export const cookingStepPhotos: Partial<Record<string, readonly ImageSourcePropType[]>> = {
  '52795': [
    require('../../../assets/cooking/chicken-handi/step-1.webp'),
    require('../../../assets/cooking/chicken-handi/step-2.webp'),
    require('../../../assets/cooking/chicken-handi/step-3.webp'),
    require('../../../assets/cooking/chicken-handi/step-4.webp'),
    require('../../../assets/cooking/chicken-handi/step-5.webp'),
    require('../../../assets/cooking/chicken-handi/step-6.webp'),
    require('../../../assets/cooking/chicken-handi/step-7.webp'),
    require('../../../assets/cooking/chicken-handi/step-8.webp'),
    require('../../../assets/cooking/chicken-handi/step-9.webp'),
  ],
  '53466': [
    require('../../../assets/cooking/belgian-waterzooi/step-1.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-2.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-3.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-4.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-5.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-6.webp'),
    require('../../../assets/cooking/belgian-waterzooi/step-7.webp'),
  ],
  '53358': [
    require('../../../assets/cooking/chicken-mandi/step-1.webp'),
    require('../../../assets/cooking/chicken-mandi/step-2.webp'),
    require('../../../assets/cooking/chicken-mandi/step-3.webp'),
    require('../../../assets/cooking/chicken-mandi/step-4.webp'),
    require('../../../assets/cooking/chicken-mandi/step-5.webp'),
    require('../../../assets/cooking/chicken-mandi/step-6.webp'),
    require('../../../assets/cooking/chicken-mandi/step-7.webp'),
    require('../../../assets/cooking/chicken-mandi/step-8.webp'),
    require('../../../assets/cooking/chicken-mandi/step-9.webp'),
  ],
};

export const cookingStepTitles: Partial<Record<string, readonly string[]>> = {
  '52795': ['Fry the onions', 'Soften the tomatoes', 'Add onion and ginger', 'Stir in cumin and chillies', 'Cook the ground spices', 'Simmer the chicken', 'Stir in the yogurt', 'Add the cream', 'Garnish and serve'],
  '53466': ['Simmer the chicken', 'Prep the chicken and vegetables', 'Add the sliced vegetables', 'Add the cooked chicken', 'Add cream and stock', 'Thicken the stew', 'Season and serve'],
  '53358': ['Marinate the chicken', 'Soak the rice', 'Sauté the onions', 'Add the spices', 'Simmer the chicken', 'Cook the rice', 'Steam the chicken and rice', 'Optional smoky finish', 'Garnish and serve'],
};
