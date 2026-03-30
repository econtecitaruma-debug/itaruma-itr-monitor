CREATE TABLE `alertas_inconsistencia` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propriedadeId` int NOT NULL,
	`tipoAlerta` varchar(100) NOT NULL,
	`descricao` text NOT NULL,
	`severidade` enum('baixa','media','alta','critica') NOT NULL,
	`scoreRisco` decimal(5,2),
	`dataDeteccao` timestamp NOT NULL DEFAULT (now()),
	`status` enum('novo','em_analise','resolvido','falso_positivo') NOT NULL DEFAULT 'novo',
	`resolvidoEm` timestamp,
	`notas` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alertas_inconsistencia_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `benfeitorias_declaradas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propriedadeId` int NOT NULL,
	`ano` int NOT NULL,
	`tipo` varchar(100) NOT NULL,
	`descricao` text,
	`valor` decimal(14,2) NOT NULL,
	`dataDeclaracao` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `benfeitorias_declaradas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `imagens_satelite` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propriedadeId` int NOT NULL,
	`dataCaptura` date NOT NULL,
	`satelite` varchar(50) NOT NULL,
	`urlS3` varchar(500) NOT NULL,
	`ndviMedia` decimal(5,3),
	`classificacaoUsoSolo` varchar(100),
	`metadadosJson` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `imagens_satelite_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `imposto_renda_rural` (
	`id` int AUTO_INCREMENT NOT NULL,
	`produtorId` int NOT NULL,
	`ano` int NOT NULL,
	`rendaBruta` decimal(14,2) NOT NULL,
	`benfeitoriasValor` decimal(14,2),
	`dataDeclaracao` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `imposto_renda_rural_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `produtores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cpfCnpj` varchar(20) NOT NULL,
	`nome` varchar(255) NOT NULL,
	`email` varchar(320),
	`telefone` varchar(20),
	`tipoProdutor` enum('pessoa_fisica','pessoa_juridica') NOT NULL,
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	`ativo` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `produtores_id` PRIMARY KEY(`id`),
	CONSTRAINT `produtores_cpfCnpj_unique` UNIQUE(`cpfCnpj`)
);
--> statement-breakpoint
CREATE TABLE `propriedades_rurais` (
	`id` int AUTO_INCREMENT NOT NULL,
	`produtorId` int NOT NULL,
	`matricula` varchar(50) NOT NULL,
	`nome` varchar(255) NOT NULL,
	`areaTotalHectares` decimal(12,2) NOT NULL,
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`municipio` varchar(100) NOT NULL,
	`estado` varchar(2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `propriedades_rurais_id` PRIMARY KEY(`id`),
	CONSTRAINT `propriedades_rurais_matricula_unique` UNIQUE(`matricula`)
);
--> statement-breakpoint
CREATE TABLE `registros_itr` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propriedadeId` int NOT NULL,
	`ano` int NOT NULL,
	`vtnHectare` decimal(12,2) NOT NULL,
	`areaTotalDeclarada` decimal(12,2) NOT NULL,
	`aliquota` decimal(5,2) NOT NULL,
	`valorItrPago` decimal(14,2) NOT NULL,
	`dataDeclaracao` date,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `registros_itr_id` PRIMARY KEY(`id`)
);
