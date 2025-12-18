/*
  # GMAO Hospital Equipment Management System

  1. New Tables
    - `equipements` (Equipment)
      - `id` (uuid, primary key)
      - `nom` (text) - Equipment name
      - `marque` (text) - Brand
      - `modele` (text) - Model
      - `num_serie` (text) - Serial number
      - `service` (text) - Department
      - `date_acquisition` (timestamptz) - Acquisition date
      - `criticite` (text) - Criticality level
      - `statut` (text) - Status (En service, En panne, En maintenance)
      - `created_at` (timestamptz)

    - `interventions` (Maintenance interventions)
      - `id` (uuid, primary key)
      - `equipement_id` (uuid, foreign key) - Links to equipment
      - `type_maint` (text) - Maintenance type (Corrective, Préventive)
      - `description` (text) - Problem description
      - `priorite` (text) - Priority level
      - `technicien` (text) - Technician name
      - `statut_ot` (text) - Work order status
      - `cause_panne` (text) - Failure cause
      - `actions_prises` (text) - Actions taken
      - `date_creation` (timestamptz) - Creation date
      - `date_cloture` (timestamptz) - Closure date
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for public access (can be restricted later with auth)
*/

CREATE TABLE IF NOT EXISTS equipements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL,
  marque text,
  modele text,
  num_serie text,
  service text NOT NULL,
  date_acquisition timestamptz DEFAULT now(),
  criticite text DEFAULT 'Moyenne',
  statut text DEFAULT 'En service',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interventions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipement_id uuid REFERENCES equipements(id) ON DELETE CASCADE,
  type_maint text NOT NULL,
  description text NOT NULL,
  priorite text DEFAULT 'Normale',
  technicien text NOT NULL,
  statut_ot text DEFAULT 'Ouvert',
  cause_panne text,
  actions_prises text,
  date_creation timestamptz DEFAULT now(),
  date_cloture timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE equipements ENABLE ROW LEVEL SECURITY;
ALTER TABLE interventions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to equipements"
  ON equipements FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to equipements"
  ON equipements FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to equipements"
  ON equipements FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to equipements"
  ON equipements FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to interventions"
  ON interventions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert access to interventions"
  ON interventions FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update access to interventions"
  ON interventions FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete access to interventions"
  ON interventions FOR DELETE
  TO public
  USING (true);

CREATE INDEX IF NOT EXISTS idx_interventions_equipement ON interventions(equipement_id);
CREATE INDEX IF NOT EXISTS idx_equipements_statut ON equipements(statut);
CREATE INDEX IF NOT EXISTS idx_interventions_statut ON interventions(statut_ot);