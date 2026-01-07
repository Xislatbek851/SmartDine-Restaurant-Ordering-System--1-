import { useEffect, useState } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function useDataInitializer() {
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeData();
  }, []);

  async function initializeData() {
    try {
      // Check if products exist
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/products`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const products = await response.json();
        
        // If no products exist, seed initial data
        if (products.length === 0) {
          console.log('Seeding initial data...');
          const seedResponse = await fetch(
            `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/seed`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${publicAnonKey}`
              }
            }
          );
          
          if (seedResponse.ok) {
            console.log('Initial data seeded successfully');
          }
        }
        
        setInitialized(true);
      }
    } catch (error) {
      console.error('Failed to initialize data:', error);
    } finally {
      setLoading(false);
    }
  }

  return { initialized, loading };
}
