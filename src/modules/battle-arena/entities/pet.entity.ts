import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('pets')
export class Pet {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    ownerId: string;

    @Column({ default: 'fire' })
    type: string;

    @Column({ default: 0 })
    strength: number;

    @Column({ default: 0 })
    defense: number;

    @Column({ default: 0 })
    speed: number;

    @Column({ default: 0 })
    skillPoints: number;

    @Column({ default: 1 })
    level: number;

    @Column({ default: 'rest' }) // 'rest' or 'battle'
    status: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
