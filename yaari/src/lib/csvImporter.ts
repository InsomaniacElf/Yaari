import { supabase } from '@/integrations/supabase/client';

// Note: This is a utility for importing CSV data. 
// For a 30k+ row dataset, this should be run in batches or server-side
// Due to browser limitations, consider using a backend script instead

export async function importIngredientsFromCSV(csvContent: string): Promise<{ success: number; errors: number }> {
  const lines = csvContent.split('\n');
  let success = 0;
  let errors = 0;
  
  // Skip header rows (first 10 lines based on CSV structure)
  const dataLines = lines.slice(10);
  
  // Process in batches of 100 to avoid overwhelming the database
  const batchSize = 100;
  
  for (let i = 0; i < dataLines.length; i += batchSize) {
    const batch = dataLines.slice(i, i + batchSize);
    const records = [];
    
    for (const line of batch) {
      if (!line.trim()) continue;
      
      try {
        // Parse CSV line (handling quoted values with commas)
        const values = parseCSVLine(line);
        
        if (values.length >= 7) {
          records.push({
            cosing_ref_no: values[0],
            inci_name: values[1],
            function: values[8] || null,
            description: values[6] || null,
            cas_no: values[4] || null,
          });
        }
      } catch (error) {
        errors++;
        console.error('Error parsing line:', error);
      }
    }
    
    if (records.length > 0) {
      const { error } = await supabase
        .from('ingredients')
        .insert(records);
      
      if (error) {
        console.error('Batch insert error:', error);
        errors += records.length;
      } else {
        success += records.length;
      }
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return { success, errors };
}

function parseCSVLine(line: string): string[] {
  const values = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current.trim());
  return values;
}
