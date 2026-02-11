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

    @Column({ default: 0 })
    wins: number;

    @Column({ default: 0 })
    losses: number;

    @Column({ default: 0 })
    draws: number;

    @Column({ default: 'Cá này ngon, hãy đến xơi tôi đi!' })
    battleCry: string;

    @Column({ type: 'simple-array', nullable: true })
    punchlines: string[];

    @Column({ type: 'simple-array', nullable: true })
    battleMoves: string[]; // List of BattleCommand (STRENGTH, DEFENSE, SPEED)

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
