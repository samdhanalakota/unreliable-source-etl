import { Entity, PrimaryColumn, Column, CreateDateColumn } from "typeorm";

@Entity("records")
export class Record {
  @PrimaryColumn({ type: "varchar", length: 255 })
  id!: string;

  @Column({ type: "varchar", length: 500 })
  name!: string;

  @Column({ type: "varchar", length: 10 })
  currency!: string;

  @Column({ type: "decimal", precision: 15, scale: 2 })
  price!: number;

  @Column({ type: "varchar", length: 1000, nullable: true })
  website!: string | null;

  @Column({ type: "timestamp" })
  last_updated!: Date;

  @Column({ type: "varchar", length: 255, nullable: true })
  category!: string | null;

  @Column({ type: "decimal", precision: 5, scale: 4, nullable: true })
  commission_rate!: number | null;

  @Column({ type: "varchar", length: 20, nullable: true })
  status!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  contact_email!: string | null;

  @Column({ type: "text", array: true })
  tags!: string[];

  @Column({ type: "varchar", length: 2, nullable: true })
  country_code!: string | null;

  @Column({ type: "timestamp", nullable: true })
  created_at!: Date | null;

  @Column({ type: "varchar", length: 50 })
  provider_metadata_node_id!: string;

  @Column({ type: "varchar", length: 100 })
  provider_metadata_checksum!: string;

  @CreateDateColumn({ type: "timestamp" })
  loaded_at!: Date;
}
