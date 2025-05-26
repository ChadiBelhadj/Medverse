import pandas as pd
import sys

def find_column_key(columns, keywords):
    """Find a column name that contains any of the keywords (case-insensitive)."""
    for col in columns:
        if any(keyword.lower() in col.lower() for keyword in keywords):
            return col
    return None

def read_liver_data(file_path, num_rows):
    """
    Reads the liver patient dataset from a CSV file using pandas and returns a list of dictionaries.
    Limits the output to the number of rows specified by the user.
    Handles missing columns and invalid data.
    """
    liver_data = []
    
    try:
        # Read CSV with pandas using latin1 encoding
        df = pd.read_csv(file_path, encoding="latin1")
        
        # Print the first 5 rows for inspection
        print("\nFirst 5 rows of the dataset:")
        print(df.head())
        
        # Print column names for debugging
        print("\nCSV Column Names:", list(df.columns))
        
        # Dynamically find column names
        age_key = find_column_key(df.columns, ['age'])
        gender_key = find_column_key(df.columns, ['gender'])
        total_bilirubin_key = find_column_key(df.columns, ['total bilirubin'])
        direct_bilirubin_key = find_column_key(df.columns, ['direct bilirubin'])
        alkphos_key = find_column_key(df.columns, ['alkphos', 'alkaline'])
        sgpt_key = find_column_key(df.columns, ['sgpt', 'alamine'])
        sgot_key = find_column_key(df.columns, ['sgot', 'aspartate'])
        total_proteins_key = find_column_key(df.columns, ['total protiens', 'total proteins'])
        albumin_key = find_column_key(df.columns, ['alb', 'albumin'])
        ag_ratio_key = find_column_key(df.columns, ['a/g', 'albumin and globulin'])
        result_key = find_column_key(df.columns, ['result'])

        # Check if all required columns are found
        if not all([age_key, gender_key, total_bilirubin_key, direct_bilirubin_key,
                    alkphos_key, sgpt_key, sgot_key, total_proteins_key,
                    albumin_key, ag_ratio_key, result_key]):
            raise KeyError("One or more required columns not found")

        # Process rows
        for _, row in df.iterrows():
            try:
                # Convert data, handling empty values
                def safe_int(value, field_name):
                    if pd.isna(value) or str(value).strip() == '':
                        raise ValueError(f"Empty or invalid value in {field_name}")
                    return int(value)

                def safe_float(value, field_name):
                    if pd.isna(value) or str(value).strip() == '':
                        raise ValueError(f"Empty or invalid value in {field_name}")
                    return float(value)

                data_entry = {
                    'age': safe_int(row[age_key], 'age'),
                    'gender': str(row[gender_key]).strip(),
                    'totalBilirubin': safe_float(row[total_bilirubin_key], 'total bilirubin'),
                    'directBilirubin': safe_float(row[direct_bilirubin_key], 'direct bilirubin'),
                    'alkalinePhosphatase': safe_int(row[alkphos_key], 'alkaline phosphatase'),
                    'alamineAminotransferase': safe_int(row[sgpt_key], 'alamine aminotransferase'),
                    'aspartateAminotransferase': safe_int(row[sgot_key], 'aspartate aminotransferase'),
                    'totalProteins': safe_float(row[total_proteins_key], 'total proteins'),
                    'albumin': safe_float(row[albumin_key], 'albumin'),
                    'albuminGlobulinRatio': safe_float(row[ag_ratio_key], 'albumin/globulin ratio'),
                    'liverPatient': 0 if safe_int(row[result_key], 'result') == 2 else 1
                }
                liver_data.append(data_entry)
                
                # Stop if we have enough rows
                if len(liver_data) >= num_rows:
                    break
                    
            except (ValueError, KeyError) as e:
                print(f"Skipping row due to error: {e}")
                continue
                
        return liver_data[:num_rows]
    
    except FileNotFoundError:
        print(f"Error: File '{file_path}' not found.")
        return []
    except Exception as e:
        print(f"Error reading file: {str(e)}")
        return []

def write_to_file(liver_data, output_file):
    """
    Writes the liver data to a text file in the specified format.
    """
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write("LiverPatientData[] = [\n")
            for entry in liver_data:
                f.write("  { ")
                items = [
                    f"age: {entry['age']}",
                    f"gender: '{entry['gender']}'",
                    f"totalBilirubin: {entry['totalBilirubin']}",
                    f"directBilirubin: {entry['directBilirubin']}",
                    f"alkalinePhosphatase: {entry['alkalinePhosphatase']}",
                    f"alamineAminotransferase: {entry['alamineAminotransferase']}",
                    f"aspartateAminotransferase: {entry['aspartateAminotransferase']}",
                    f"totalProteins: {entry['totalProteins']}",
                    f"albumin: {entry['albumin']}",
                    f"albuminGlobulinRatio: {entry['albuminGlobulinRatio']}",
                    f"liverPatient: {entry['liverPatient']}"
                ]
                f.write(", ".join(items))
                f.write(" },\n")
            f.write("];\n")
        print(f"\nData written to {output_file}")
    except Exception as e:
        print(f"Error writing to file: {str(e)}")

def main():
    file_path = 'Liver Patient Dataset (LPD)_train.csv'
    output_file = 'liver_data_output.txt'
    
    # Use the number of rows provided (1000)
    num_rows = 1000
    
    # Read and process the data
    result = read_liver_data(file_path, num_rows)
    
    # Write the result to a text file
    if result:
        write_to_file(result, output_file)
        print(f"Total rows processed: {len(result)}")
    else:
        print("No data processed.")

if __name__ == "__main__":
    main()